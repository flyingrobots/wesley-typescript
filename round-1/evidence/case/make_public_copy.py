"""Copy the case evidence to a public tree with machine paths replaced by placeholders.

The originals stay untouched. Usage: make_public_copy.py CASE_DIR
"""
import fnmatch
import os
import re
import sys
from pathlib import Path

case = Path(sys.argv[1]).resolve()
out = case / "public"
if out.exists():
    sys.exit("public copy already exists; refusing to overwrite")

tmp = os.environ["TMPDIR"].rstrip("/")
skip_dirs = ["work*", "wd-*", "wesley-clone", "real-run-work", "node_modules", ".git", "versions"]
replacements = [
    (str(case), "<case>"),
    (str(case).replace("/private/tmp", "/tmp"), "<case>"),
    (str(case.parent), "<scratchpad>"),
    ("/private" + tmp, "<tmp>"),
    (tmp, "<tmp>"),
    ("<skill>", "<skill>"),
    ("~/.agents", "~/.agents"),
    ("~", "~"),
    ("<runner-home>", "<runner-home>"),
]
leftover = re.compile(r"/(?:Users|home)/[^/\s`'\"]+|-(?:Users|home)-[A-Za-z0-9._]+-", re.IGNORECASE)

sources = {
    "evidence": case / "evidence",
    "packets": case / "packets",
    "case": case / "case-draft",
    "post": case / "post",
}
extra_files = ["PROVISIONAL_ADJUDICATION.md", "frozen-testimony.sha256", "case.json", "checker-result.json", "header-input.json", "make_case.py", "make_public_copy.py"]

copied = 0
redacted = 0
skipped = []


def emit(source: Path, target: Path) -> None:
    global copied, redacted
    try:
        text = source.read_bytes().decode("utf-8")
    except UnicodeDecodeError:
        skipped.append(str(source.relative_to(case)) + " (not UTF-8)")
        return
    clean = text
    for old, new in replacements:
        clean = clean.replace(old, new)
    clean = leftover.sub("<home>", clean)
    if clean != text:
        redacted += 1
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(clean, encoding="utf-8")
    copied += 1


for name, root in sources.items():
    for directory, subdirs, files in os.walk(root):
        kept = []
        for sub in sorted(subdirs):
            path = Path(directory) / sub
            if path.is_symlink() or any(fnmatch.fnmatch(sub, pattern) for pattern in skip_dirs):
                skipped.append(str(path.relative_to(case)) + "/")
            else:
                kept.append(sub)
        subdirs[:] = kept
        for file in sorted(files):
            path = Path(directory) / file
            if path.is_symlink() or not path.is_file():
                skipped.append(str(path.relative_to(case)) + " (not a regular file)")
                continue
            emit(path, out / name / path.relative_to(root))

for file in extra_files:
    emit(case / file, out / "front-office" / file)

(out / "REDACTION.md").write_text(
    "# Public copy of the case evidence\n\n"
    "This tree is a copy of the review's case directory made for the evidence branch. "
    "Machine paths were replaced by the placeholders `<case>`, `<scratchpad>`, `<tmp>`, `<skill>`, `<runner-home>`, `<home>` and `~`; "
    f"{redacted} of {copied} files were changed that way. Nothing else was altered. "
    "The unredacted originals, and the digests recorded in `front-office/frozen-testimony.sha256`, refer to the private copies, "
    "so those digests do not match the redacted files here.\n\n"
    "Left out (emitter work directories, a local clone of the pinned Wesley checkout, former case editions, and anything not a regular UTF-8 file):\n\n"
    + "".join(f"- `{item}`\n" for item in skipped),
    encoding="utf-8",
)
print(f"copied {copied}, redacted {redacted}, skipped {len(skipped)}")
