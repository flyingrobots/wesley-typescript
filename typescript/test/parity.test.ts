import { afterEach, describe, expect, test } from "bun:test";
import Ajv2020 from "ajv/dist/2020.js";

import { chmod, mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import caseSchema from "../schemas/parity-case.json";
import errorSchema from "../schemas/parity-error.json";
import helpSchema from "../schemas/parity-help.json";
import schemaSchema from "../schemas/parity-schema.json";
import summarySchema from "../schemas/parity-summary.json";
import {
  judgeCase,
  missingCases,
  readExpectations,
  summarize,
} from "../parity/judge.ts";
import type { CaseRecord, Expectations, SummaryRecord } from "../parity/judge.ts";
import { runParity } from "../parity/run.ts";
import type { Emitted, Inputs, ParityPorts } from "../parity/run.ts";
import { compareModules } from "../parity/syntax.ts";

// Each pair is the same module spelled the way Wesley's built-in emitter
// prints it and the way the TypeScript compiler's printer prints it.
const sameModule: [string, string, string][] = [
  [
    "indentation and blank lines",
    "export interface User {\n  id: string;\n}\n\nexport type Id = string;\n",
    "export interface User {\n    id: string;\n}\nexport type Id = string;\n",
  ],
  ["quote style", "import { Reader } from '../codec.js';\n", 'import { Reader } from "../codec.js";\n'],
  [
    "a trailing comma in an object literal",
    "export const op = {\n  name: \"a\",\n  args: [1, 2,],\n} as const;\n",
    'export const op = { name: "a", args: [1, 2] } as const;\n',
  ],
  [
    "the separator after the last member of a type",
    "export type R<T> = { ok: true; value: T };\n",
    "export type R<T> = {\n    ok: true;\n    value: T;\n};\n",
  ],
  [
    "a leading bar on a union",
    "export type Color =\n    | 'RED'\n    | 'GREEN';\n",
    'export type Color = "RED" | "GREEN";\n',
  ],
  ["a leading bar on a single member", "export type Solo =\n    | 'ONE';\n", 'export type Solo = "ONE";\n'],
  [
    "a quoted property name in a type",
    "export interface User {\n    created_at: string;\n}\n",
    'export interface User {\n    "created_at": string;\n}\n',
  ],
  [
    "a quoted property name in an object literal",
    "export const user = { id: 1 };\n",
    'export const user = { "id": 1 };\n',
  ],
  ["bracket access to a property", "export const id = user.id;\n", 'export const id = user["id"];\n'],
  [
    "parentheses around one arrow parameter",
    "export const read = (r) => decode(r);\n",
    "export const read = r => decode(r);\n",
  ],
  [
    "section banner comments",
    "/* @generated */\n//\n// ─── type User ───\n\nexport type Id = string;\n",
    "/* @generated */\nexport type Id = string;\n",
  ],
  // A byte order mark is not part of the module's text once it is read.
  ["a byte order mark", "﻿export type Id = string;\n", "export type Id = string;\n"],
];

// Each pair differs in something a consumer of the module can observe.
const differentModule: [string, string, string, string][] = [
  // `user?.["id"]` yields undefined where `user.id` throws.
  ["optional bracket access against plain access", "statement", "export const id = user.id;", 'export const id = user?.["id"];'],
  ["a stray closing brace", "syntax", "export type A = string;", "export type A = string;\n}"],
  ["a stray closing parenthesis", "syntax", "export type A = string;", "export type A = string;\n)"],
  [
    "a merge conflict marker",
    "syntax",
    "export type A = string;\n",
    "<<<<<<< ours\nexport type A = string;\n=======\n>>>>>>> theirs\n",
  ],
  ["the same syntax error in both modules", "syntax", "export type A = string;\n}", "export type A = string;\n}"],
  [
    "a comment after a template literal with a substitution",
    "comment",
    "export const a = `x${1}y`;\n// one\nexport type A = string;",
    "export const a = `x${1}y`;\n// two\nexport type A = string;",
  ],
  [
    "a comment after a regular expression that holds a backtick",
    "comment",
    "export const r = /`/;\n// one\nexport type A = string;",
    "export const r = /`/;\n// two\nexport type A = string;",
  ],
  ["two modules with nothing in them", "empty", "", "\n"],
  ["a property type", "statement", "export interface U { id: string; }", "export interface U { id: number; }"],
  ["an optional property", "statement", "export interface U { id?: string; }", "export interface U { id: string; }"],
  ["a nullable property", "statement", "export interface U { id: string | null; }", "export interface U { id: string; }"],
  ["a missing property", "statement", "export interface U { id: string; name: string; }", "export interface U { id: string; }"],
  ["a readonly property", "statement", "export interface U { readonly id: string; }", "export interface U { id: string; }"],
  ["the order of properties", "statement", "export interface U { a: string; b: string; }", "export interface U { b: string; a: string; }"],
  ["a missing export", "statement", "export type Id = string;", "type Id = string;"],
  ["the order of declarations", "statement", "export type A = string;\nexport type B = string;", "export type B = string;\nexport type A = string;"],
  ["an extra declaration", "statement", "export type A = string;", "export type A = string;\nexport type B = string;"],
  ["a missing declaration", "statement", "export type A = string;\nexport type B = string;", "export type A = string;"],
  ["a string value", "statement", "export const kind = 'QUERY';", 'export const kind = "MUTATION";'],
  ["a number value", "statement", "export const tag = 1;", "export const tag = 2;"],
  ["a property name that is not an identifier", "statement", "export interface U { 'a-b': string; }", 'export interface U { "a_b": string; }'],
  ["bracket access to another property", "statement", "export const id = user.id;", 'export const id = user["name"];'],
  ["a union member", "statement", "export type C = 'RED' | 'GREEN';", 'export type C = "RED";'],
  ["the generated-file header", "comment", "/* @generated by Wesley. Do not edit. */\nexport type A = string;", "/* generated */\nexport type A = string;"],
  ["a dropped comment that is not a banner", "comment", "// Field order is SDL declaration order.\nexport type A = string;", "export type A = string;"],
  ["an added comment", "comment", "export type A = string;", "// extra\nexport type A = string;"],
  // A shebang line decides which program runs the module.
  ["an added shebang line", "comment", "export type A = string;", "#!/usr/bin/env node\nexport type A = string;"],
  [
    "another shebang line",
    "comment",
    "#!/usr/bin/env node\nexport type A = string;",
    "#!/usr/bin/env bun\nexport type A = string;",
  ],
  ["a comment on the same line as code", "comment", "export type A = string; // one", "export type A = string; // two"],
  ["a dropped comment on the same line as code", "comment", "export type A = string; // one", "export type A = string;"],
  // Only the built-in emitter prints banners, so only its banners are ignored.
  ["a banner comment in this target's module", "comment", "export type A = string;", "// ─── type A ───\nexport type A = string;"],
];

describe("comparing two generated modules", () => {
  test.each(sameModule)("ignores %s", (_name, builtIn, external) => {
    expect(compareModules(builtIn, external)).toBeUndefined();
  });

  test.each(differentModule)("reports %s", (_name, part, builtIn, external) => {
    expect<string | undefined>(compareModules(builtIn, external)?.part).toBe(part);
  });

  test("names the first declaration that differs and shows both spellings", () => {
    const difference = compareModules(
      "export type A = string;\nexport interface U { id: string; }",
      "export type A = string;\nexport interface U { id: number; }",
    );
    expect(difference).toEqual({
      part: "statement",
      index: 1,
      builtIn: "export interface U { id: string; }",
      external: "export interface U { id: number; }",
    });
  });
});

const refusal = "No LE-binary codec is defined for DateTime";
const expectations: Expectations = {
  wesley: { repository: "example/wesley", revision: "0".repeat(40) },
  notLowered: ["broken.graphql"],
  differences: [
    {
      fixtures: ["scalar.graphql"],
      modes: ["le-binary"],
      outcome: "external-refuses",
      message: refusal,
      status: "accepted",
      reason: "The built-in module does not type-check.",
      reference: "example/wesley#1",
    },
    {
      fixtures: ["directive.graphql"],
      modes: ["models", "le-binary"],
      outcome: "external-refuses",
      message: "Invalid Wesley IR",
      status: "defect",
      reason: "The target does not read the newer IR.",
      reference: "example/wesley-typescript#2",
    },
  ],
};

describe("judging one case against the expectations", () => {
  test("a match with nothing recorded is parity", () => {
    const record = judgeCase("plain.graphql", "models", { outcome: "match" }, expectations);
    expect(record).toMatchObject({ verdict: "parity", expected: { outcome: "match" } });
  });

  test("a recorded fixture that Wesley does not lower is parity", () => {
    const record = judgeCase("broken.graphql", "models", { outcome: "not-lowered" }, expectations);
    expect(record.verdict).toBe("parity");
  });

  test("an accepted refusal with the recorded message is accepted and carries its reason", () => {
    const record = judgeCase(
      "scalar.graphql",
      "le-binary",
      { outcome: "external-refuses", message: refusal },
      expectations,
    );
    expect(record).toMatchObject({
      verdict: "accepted",
      reason: "The built-in module does not type-check.",
      reference: "example/wesley#1",
    });
  });

  test("a recorded defect that still reproduces is a defect", () => {
    const record = judgeCase(
      "directive.graphql",
      "models",
      { outcome: "external-refuses", message: "Invalid Wesley IR" },
      expectations,
    );
    expect(record).toMatchObject({ verdict: "defect", reference: "example/wesley-typescript#2" });
  });

  test("a refusal with another message is unexpected", () => {
    const record = judgeCase(
      "scalar.graphql",
      "le-binary",
      { outcome: "external-refuses", message: "No LE-binary codec is defined for UUID" },
      expectations,
    );
    expect(record.verdict).toBe("unexpected");
  });

  test("a recorded refusal that no longer happens is unexpected", () => {
    const record = judgeCase("scalar.graphql", "le-binary", { outcome: "match" }, expectations);
    expect(record.verdict).toBe("unexpected");
  });

  test("a refusal recorded for one mode does not cover the other", () => {
    const record = judgeCase(
      "scalar.graphql",
      "models",
      { outcome: "external-refuses", message: refusal },
      expectations,
    );
    expect(record.verdict).toBe("unexpected");
  });

  test("a fixture that Wesley stops lowering is unexpected", () => {
    const record = judgeCase("plain.graphql", "models", { outcome: "not-lowered" }, expectations);
    expect(record.verdict).toBe("unexpected");
  });

  test("a recorded unlowered fixture that now matches is unexpected", () => {
    const record = judgeCase("broken.graphql", "models", { outcome: "match" }, expectations);
    expect(record.verdict).toBe("unexpected");
  });

  test.each([
    ["differing output", { outcome: "differs", detail: "statement 3" }],
    ["a built-in refusal", { outcome: "built-in-refuses", message: "refused" }],
  ] as const)("%s is unexpected", (_name, observed) => {
    expect(judgeCase("plain.graphql", "models", observed, expectations).verdict).toBe("unexpected");
  });
});

describe("expectations that name a fixture the run did not see", () => {
  test("each one is an unexpected missing case", () => {
    const records = missingCases(["scalar.graphql", "directive.graphql"], expectations);
    expect(records.map(({ fixture, mode, observed, verdict }) => ({ fixture, mode, observed, verdict }))).toEqual([
      { fixture: "broken.graphql", mode: "models", observed: { outcome: "missing" }, verdict: "unexpected" },
      { fixture: "broken.graphql", mode: "le-binary", observed: { outcome: "missing" }, verdict: "unexpected" },
    ]);
  });

  test("none is reported when every named fixture was seen", () => {
    expect(missingCases(["broken.graphql", "scalar.graphql", "directive.graphql"], expectations)).toEqual([]);
  });
});

describe("summarizing a run", () => {
  const record = (verdict: CaseRecord["verdict"]) =>
    ({ ...judgeCase("plain.graphql", "models", { outcome: "match" }, expectations), verdict });

  test("counts each verdict and passes when none is unexpected", () => {
    const summary = summarize(2, [record("parity"), record("parity"), record("accepted"), record("defect")]);
    expect(summary).toMatchObject({
      fixtures: 2, cases: 4, parity: 2, accepted: 1, defects: 1, unexpected: 0, ok: true,
    });
  });

  test("fails when a case is unexpected", () => {
    expect(summarize(1, [record("parity"), record("unexpected")])).toMatchObject({ unexpected: 1, ok: false });
  });

  test("counts compared pairs apart from schemas Wesley did not lower", () => {
    const unlowered = judgeCase("broken.graphql", "models", { outcome: "not-lowered" }, expectations);
    const summary = summarize(2, [record("parity"), unlowered, unlowered]);
    expect(summary).toMatchObject({ parity: 3, matched: 1, notLowered: 2 });
  });

  test("fails when no case ran", () => {
    expect(summarize(0, [])).toMatchObject({ cases: 0, ok: false });
  });
});

describe("reading the expectations file", () => {
  const document = () => structuredClone(expectations);

  test("returns a valid document", () => {
    expect(readExpectations(JSON.stringify(expectations))).toEqual(expectations);
  });

  test("refuses a revision that is not a full commit id", () => {
    const text = JSON.stringify({ ...document(), wesley: { repository: "example/wesley", revision: "main" } });
    expect(() => readExpectations(text)).toThrow("Invalid parity expectations");
  });

  test("refuses a fixture and mode recorded twice", () => {
    const text = JSON.stringify({
      ...document(),
      differences: [expectations.differences[0], expectations.differences[0]],
    });
    expect(() => readExpectations(text)).toThrow("scalar.graphql (le-binary) is recorded more than once");
  });

  test("refuses a fixture recorded both as unlowered and as a difference", () => {
    const text = JSON.stringify({ ...document(), notLowered: ["scalar.graphql"] });
    expect(() => readExpectations(text)).toThrow("scalar.graphql (le-binary) is recorded more than once");
  });
});

describe("the parity command", () => {
  const cli = fileURLToPath(new URL("../parity/cli.ts", import.meta.url));
  // Each test starts one or more processes (Bun, Git, a stand-in `wesley`),
  // which can take longer than the runner's 5-second default on a busy machine.
  const processTimeout = 30_000;
  const ajv = new Ajv2020({ allErrors: true, strict: true });
  const validators = [caseSchema, summarySchema, errorSchema, helpSchema, schemaSchema].map((schema) =>
    ajv.compile(schema),
  );
  const spawn = async (command: string[], cwd?: string) => {
    const child = Bun.spawn(command, {
      ...(cwd === undefined ? {} : { cwd }),
      stdin: "ignore",
      stdout: "pipe",
      stderr: "pipe",
      // Only the search path reaches the child: no developer Git
      // configuration, home directory, locale or time zone.
      env: { PATH: process.env["PATH"] ?? "", GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1" },
    });
    const [stdout, stderr, code] = await Promise.all([
      new Response(child.stdout).text(),
      new Response(child.stderr).text(),
      child.exited,
    ]);
    return { stdout, stderr, code };
  };
  const textLines = (text: string) => text.split("\n").filter((line) => line.length > 0);
  // Parsed lines stay `unknown`; a line counts only when one of the five
  // published schemas accepts it.
  const parsed = (text: string) => textLines(text).map((line): unknown => JSON.parse(line));
  const invalid = (records: unknown[]) =>
    records.filter((record) => !validators.some((validate) => validate(record)));
  const kinds = (records: unknown[]) =>
    records.map((record) =>
      typeof record === "object" && record !== null && "kind" in record ? record.kind : "(no kind)",
    );
  const run = async (args: string[]) => {
    const { stdout, stderr, code } = await spawn([process.execPath, cli, ...args]);
    return { stdout: parsed(stdout), stderr: parsed(stderr), code };
  };

  test("--schema prints one valid schema record for each of its five message types", async () => {
    const result = await run(["--schema"]);
    expect(result.code).toBe(0);
    expect(invalid(result.stdout)).toEqual([]);
    expect(kinds(result.stdout)).toEqual(["schema", "schema", "schema", "schema", "schema"]);
  }, processTimeout);

  test("--help prints a valid help record, then the schemas", async () => {
    const result = await run(["--help"]);
    expect(result.code).toBe(0);
    expect(invalid(result.stdout)).toEqual([]);
    expect(kinds(result.stdout)).toEqual(["help", "schema", "schema", "schema", "schema", "schema"]);
  }, processTimeout);

  test("a run without a Wesley checkout exits 2 with one valid error record", async () => {
    const result = await run([]);
    expect(result.code).toBe(2);
    expect(result.stdout).toEqual([]);
    expect(invalid(result.stderr)).toEqual([]);
    expect(result.stderr).toMatchObject([{ kind: "error", value: "--wesley-repo and --wesley-bin are required" }]);
  }, processTimeout);

  // A Git checkout with one tracked file (a fixture unless `file` names
  // another), a `wesley` that refuses every command, and an expectations file
  // for that checkout. The scratch directory comes from `mkdtemp`, and the
  // `afterEach` below removes it, and only it, when the test ends.
  const scratch: string[] = [];
  afterEach(async () => {
    const created = scratch.splice(0);
    await Promise.all(created.map((root) => rm(root, { recursive: true, force: true })));
  });
  const checkout = async (expected: { revision?: string; notLowered: string[]; file?: string }) => {
    const root = await mkdtemp(join(tmpdir(), "wesley-typescript-parity-test-"));
    scratch.push(root);
    const repo = join(root, "wesley");
    await mkdir(repo);
    const git = async (...args: string[]) => {
      const identity = ["-c", "user.name=parity-test", "-c", "user.email=parity-test@example.com"];
      const done = await spawn(["git", ...identity, "-c", "commit.gpgsign=false", ...args], repo);
      if (done.code !== 0) throw new Error(`git ${args.join(" ")} failed: ${done.stderr}`);
      return done.stdout.trim();
    };
    const file = expected.file ?? "plain.graphql";
    await git("init", "--quiet");
    await Bun.write(join(repo, file), "type Query {\n  id: ID\n}\n");
    await git("add", file);
    await git("commit", "--quiet", "--message", "fixture");
    const revision = await git("rev-parse", "HEAD");
    const bin = join(root, "wesley-that-refuses");
    await Bun.write(bin, "#!/bin/sh\necho 'schema refused' >&2\nexit 1\n");
    await chmod(bin, 0o755);
    const expectationsFile = join(root, "expectations.json");
    await Bun.write(
      expectationsFile,
      JSON.stringify({
        wesley: { repository: "example/wesley", revision: expected.revision ?? revision },
        notLowered: expected.notLowered,
        differences: [],
      }),
    );
    const work = join(root, "work");
    const args = ["--wesley-repo", repo, "--wesley-bin", bin, "--work-dir", work, "--expectations", expectationsFile];
    return { args, revision, work };
  };

  test("a checkout at another revision exits 2 with one valid error record", async () => {
    const pinned = "0".repeat(40);
    const { args, revision } = await checkout({ revision: pinned, notLowered: [] });
    const result = await run(args);
    expect(result.code).toBe(2);
    expect(result.stdout).toEqual([]);
    expect(invalid(result.stderr)).toEqual([]);
    expect(result.stderr).toMatchObject([
      { kind: "error", value: `The Wesley checkout is at ${revision}, but the expectations are for ${pinned}` },
    ]);
  }, processTimeout);

  test("a run with an unexpected case exits 1, and every line it prints is a valid record", async () => {
    const { args } = await checkout({ notLowered: [] });
    const result = await run(args);
    expect(result.code).toBe(1);
    expect(invalid(result.stdout)).toEqual([]);
    expect(kinds(result.stdout)).toEqual(["case", "case", "summary"]);
    expect(result.stdout.at(-1)).toMatchObject({ cases: 2, unexpected: 2, ok: false });
  }, processTimeout);

  test("a run in which every case is as expected exits 0", async () => {
    const { args } = await checkout({ notLowered: ["plain.graphql"] });
    const result = await run(args);
    expect(result.code).toBe(0);
    expect(invalid(result.stdout)).toEqual([]);
    expect(result.stdout.at(-1)).toMatchObject({ cases: 2, matched: 0, notLowered: 2, unexpected: 0, ok: true });
  }, processTimeout);

  test("a run over a checkout with no .graphql file exits 1", async () => {
    const { args } = await checkout({ notLowered: [], file: "README.md" });
    const result = await run(args);
    expect(result.code).toBe(1);
    expect(invalid(result.stdout)).toEqual([]);
    expect(result.stdout).toMatchObject([{ kind: "summary", fixtures: 0, cases: 0, ok: false }]);
  }, processTimeout);

  test("--human prints one line for each case that is not in parity, then the summary", async () => {
    const { args, work } = await checkout({ notLowered: [] });
    const result = await spawn([process.execPath, cli, ...args, "--human"]);
    expect(result.code).toBe(1);
    expect(textLines(result.stdout)).toEqual([
      "unexpected\tplain.graphql (models)\tnot-lowered\texpected match",
      "unexpected\tplain.graphql (le-binary)\tnot-lowered\texpected match",
      `1 fixtures, 2 cases: 0 matched, 0 not lowered, 0 accepted, 0 known defects, 2 unexpected. Outputs are in ${work}.`,
    ]);
  }, processTimeout);

  test("the committed expectations file is valid", async () => {
    const text = await Bun.file(new URL("../parity/expectations.json", import.meta.url)).text();
    expect(readExpectations(text).wesley.repository).toBe("flyingrobots/wesley");
  });
});

// In-memory emitters. `plain` matches, `broken` does not lower, `scalar`
// has no codec in the external target, and `drift` prints another type.
function fakePorts(calls: string[] = []): ParityPorts {
  const refuse = (message: string): Emitted => ({ ok: false, message });
  return {
    fixtures: async () => ["plain.graphql", "broken.graphql", "scalar.graphql", "drift.graphql"],
    inputs: async (fixture): Promise<Inputs> =>
      fixture === "broken.graphql"
        ? { ok: false, message: "expected a Name" }
        : { ok: true, ir: fixture, operations: "[]" },
    builtIn: async (fixture) =>
      fixture === "broken.graphql"
        ? refuse("expected a Name")
        : { ok: true, output: "export type Id = string;\n" },
    external: async ({ ir }, mode) => {
      calls.push(`${ir} ${mode}`);
      if (ir === "scalar.graphql" && mode === "le-binary") return refuse(refusal);
      if (ir === "drift.graphql") return { ok: true, output: "export type Id = number;\n" };
      return { ok: true, output: "export type Id = string;\n" };
    },
  };
}

async function collect(ports: ParityPorts, expected: Expectations) {
  const cases: CaseRecord[] = [];
  const summaries: SummaryRecord[] = [];
  for await (const record of runParity(ports, expected)) {
    if (record.kind === "case") cases.push(record);
    else summaries.push(record);
  }
  return { cases, summaries };
}

describe("running both emitters over the fixtures", () => {
  const observedFor = async (fixture: string, mode: string) => {
    const { cases } = await collect(fakePorts(), expectations);
    return cases.find((item) => item.fixture === fixture && item.mode === mode)?.observed;
  };

  test("the same module from both emitters is a match", async () => {
    expect(await observedFor("plain.graphql", "models")).toEqual({ outcome: "match" });
  });

  test("a fixture neither Wesley nor its emitter accepts is not lowered", async () => {
    expect(await observedFor("broken.graphql", "le-binary")).toEqual({ outcome: "not-lowered" });
  });

  test("the external target is not run without IR", async () => {
    const calls: string[] = [];
    await collect(fakePorts(calls), expectations);
    expect(calls.filter((call) => call.startsWith("broken.graphql"))).toEqual([]);
  });

  test("a refusal by the external target alone carries its message", async () => {
    expect(await observedFor("scalar.graphql", "le-binary")).toEqual({
      outcome: "external-refuses",
      message: refusal,
    });
  });

  test("different modules are reported with the declaration that differs", async () => {
    expect(await observedFor("drift.graphql", "models")).toEqual({
      outcome: "differs",
      detail: "statement 0: built-in `export type Id = string;`, external `export type Id = number;`",
    });
  });

  test("a refusal by the built-in emitter alone is reported", async () => {
    const ports = fakePorts();
    const builtIn = ports.builtIn;
    ports.builtIn = async (fixture, mode) =>
      fixture === "plain.graphql" ? { ok: false, message: "refused" } : builtIn(fixture, mode);
    const { cases } = await collect(ports, expectations);
    expect(cases.find((item) => item.fixture === "plain.graphql")?.observed).toEqual({
      outcome: "built-in-refuses",
      message: "refused",
    });
  });

  test("an emitter that succeeds on a schema Wesley does not lower is reported", async () => {
    const ports = fakePorts();
    ports.builtIn = async () => ({ ok: true, output: "export type Id = string;\n" });
    const { cases } = await collect(ports, expectations);
    expect(cases.find((item) => item.fixture === "broken.graphql")?.observed).toEqual({
      outcome: "external-refuses",
      message: "Wesley produced no IR: expected a Name",
    });
  });

  test("every fixture is judged in both modes, then expectations nobody met, then one summary", async () => {
    const { cases, summaries } = await collect(fakePorts(), expectations);
    expect(cases.map((item) => `${item.fixture} ${item.mode} ${item.verdict}`)).toEqual([
      "plain.graphql models parity",
      "plain.graphql le-binary parity",
      "broken.graphql models parity",
      "broken.graphql le-binary parity",
      "scalar.graphql models parity",
      "scalar.graphql le-binary accepted",
      "drift.graphql models unexpected",
      "drift.graphql le-binary unexpected",
      "directive.graphql models unexpected",
      "directive.graphql le-binary unexpected",
    ]);
    expect(summaries).toMatchObject([
      { fixtures: 4, cases: 10, parity: 5, accepted: 1, defects: 0, unexpected: 4, ok: false },
    ]);
  });

  test("the summary separates the three compared pairs from the two unlowered cases", async () => {
    const { summaries } = await collect(fakePorts(), expectations);
    expect(summaries).toMatchObject([{ matched: 3, notLowered: 2 }]);
  });

  test("two empty modules are not a match, and the run fails", async () => {
    const empty: ParityPorts = {
      fixtures: async () => ["plain.graphql"],
      inputs: async (fixture) => ({ ok: true, ir: fixture, operations: "[]" }),
      builtIn: async () => ({ ok: true, output: "" }),
      external: async () => ({ ok: true, output: "" }),
    };
    const { cases, summaries } = await collect(empty, { ...expectations, notLowered: [], differences: [] });
    expect(cases.map((item) => item.observed)).toEqual([
      { outcome: "differs", detail: "both modules are empty, so nothing was compared" },
      { outcome: "differs", detail: "both modules are empty, so nothing was compared" },
    ]);
    expect(summaries).toMatchObject([{ matched: 0, unexpected: 2, ok: false }]);
  });

  test("every record validates against its published schema", async () => {
    const ajv = new Ajv2020({ allErrors: true, strict: true });
    const validators = { case: ajv.compile(caseSchema), summary: ajv.compile(summarySchema) };
    const { cases, summaries } = await collect(fakePorts(), expectations);
    const records = [...cases, ...summaries];
    const invalid = records.filter((record) => !validators[record.kind](JSON.parse(JSON.stringify(record))));
    expect(invalid).toEqual([]);
    // Witness count: ten cases and one summary, from the listing test above.
    expect(records).toHaveLength(11);
  });
});
