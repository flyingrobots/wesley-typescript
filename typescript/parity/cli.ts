// The parity check's host edge: it runs the `wesley` binary and this
// repository's CLI as processes and prints one record per line.
import { mkdir, mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import caseSchema from "../schemas/parity-case.json";
import errorSchema from "../schemas/parity-error.json";
import helpSchema from "../schemas/parity-help.json";
import schemaSchema from "../schemas/parity-schema.json";
import summarySchema from "../schemas/parity-summary.json";
import { readExpectations } from "./judge.ts";
import type { CaseRecord, Mode, SummaryRecord } from "./judge.ts";
import { runParity } from "./run.ts";
import type { ParityPorts } from "./run.ts";

const help = [
  "Usage: bun run parity --wesley-repo DIR --wesley-bin FILE [--work-dir DIR] [--expectations FILE] [--human | --humanize]",
  "Run Wesley's built-in TypeScript emitters and this target over every .graphql file",
  "tracked in a Wesley checkout, and compare the results with typescript/parity/expectations.json,",
  "or with the file --expectations names.",
  "The checkout must be at the revision that file names. Both emitters' outputs are kept in the work directory.",
  "Exit status: 0 when every case is as expected, 1 when one is not, 2 when the check could not run.",
  "Use --schema for the JSON Lines output schemas.",
].join("\n");
const schemas = [caseSchema, summarySchema, errorSchema, helpSchema, schemaSchema];
const externalCli = fileURLToPath(new URL("../src/cli.ts", import.meta.url));
const committedExpectations = fileURLToPath(new URL("./expectations.json", import.meta.url));

const args = Bun.argv.slice(2);
const human = args.includes("--human") || args.includes("--humanize");

function record(kind: "error" | "help" | "schema", value: unknown): string {
  return JSON.stringify({
    _schema: { id: `wesley-typescript.parity.${kind}`, version: "1.0.0" },
    kind,
    value,
  });
}

interface Options {
  command: "help" | "schema" | "run";
  wesleyRepo?: string;
  wesleyBin?: string;
  workDir?: string;
  expectations?: string;
}

function parseOptions(args: string[]): Options {
  const options: Options = { command: "run" };
  const argumentsInOrder = args.values();
  const value = (flag: string): string => {
    const next = argumentsInOrder.next().value;
    if (next === undefined || next.startsWith("-") || next.length === 0) {
      throw new Error(`${flag} requires a path`);
    }
    return next;
  };
  for (const arg of argumentsInOrder) {
    switch (arg) {
      case "--human":
      case "--humanize":
        break;
      case "--help":
      case "-h":
        options.command = "help";
        break;
      case "--schema":
        options.command = "schema";
        break;
      case "--wesley-repo":
        options.wesleyRepo = resolve(value(arg));
        break;
      case "--wesley-bin":
        options.wesleyBin = resolve(value(arg));
        break;
      case "--work-dir":
        options.workDir = resolve(value(arg));
        break;
      case "--expectations":
        options.expectations = resolve(value(arg));
        break;
      default:
        throw new Error(`Unknown argument ${arg}`);
    }
  }
  return options;
}

interface Finished {
  code: number;
  stdout: string;
  stderr: string;
}

async function spawn(command: string[], cwd: string): Promise<Finished> {
  const child = Bun.spawn(command, { cwd, stdin: "ignore", stdout: "pipe", stderr: "pipe" });
  const [stdout, stderr, code] = await Promise.all([
    new Response(child.stdout).text(),
    new Response(child.stderr).text(),
    child.exited,
  ]);
  return { code, stdout, stderr };
}

const refusal = (finished: Finished) => ({
  ok: false as const,
  message: finished.stderr.trim() || `exit status ${finished.code}`,
});

function processPorts(wesleyRepo: string, wesleyBin: string, workDir: string): ParityPorts {
  // Wesley writes a receipt under its working directory, so it runs in the
  // work directory and never writes into the checkout it reads.
  const wesley = (...rest: string[]) => spawn([wesleyBin, "--human", ...rest], workDir);
  const directory = async (fixture: string) => {
    const path = join(workDir, fixture.replaceAll("/", "__"));
    await mkdir(path, { recursive: true });
    return path;
  };
  const builtInCommand = { models: "typescript", "le-binary": "le-binary-typescript" } as const;
  return {
    async fixtures() {
      const listed = await spawn(["git", "-C", wesleyRepo, "ls-files", "-z", "--", "*.graphql"], workDir);
      if (listed.code !== 0) throw new Error(`Could not list fixtures: ${listed.stderr.trim()}`);
      return listed.stdout.split("\0").filter((path) => path.length > 0).sort();
    },
    async inputs(fixture) {
      const schema = join(wesleyRepo, fixture);
      const lowered = await wesley("schema", "lower", "--schema", schema, "--json");
      if (lowered.code !== 0) return refusal(lowered);
      const operations = await wesley("schema", "operations", "--schema", schema, "--json");
      if (operations.code !== 0) return refusal(operations);
      const out = await directory(fixture);
      await Bun.write(join(out, "ir.json"), lowered.stdout);
      await Bun.write(join(out, "operations.json"), operations.stdout);
      return { ok: true, ir: join(out, "ir.json"), operations: join(out, "operations.json") };
    },
    async builtIn(fixture, mode: Mode) {
      const out = join(await directory(fixture), `built-in.${mode}.ts`);
      const emitted = await wesley("emit", builtInCommand[mode], "--schema", join(wesleyRepo, fixture), "--out", out);
      return emitted.code === 0 ? { ok: true, output: await Bun.file(out).text() } : refusal(emitted);
    },
    // Here `ir` and `operations` are the paths that `inputs` wrote.
    async external({ ir, operations }, mode: Mode) {
      const flags = mode === "le-binary" ? ["--le-binary"] : [];
      const emitted = await spawn(
        [process.execPath, externalCli, "--human", ...flags, "--operations", operations, ir],
        workDir,
      );
      if (emitted.code !== 0) return refusal(emitted);
      await Bun.write(join(ir, "..", `external.${mode}.ts`), emitted.stdout);
      return { ok: true, output: emitted.stdout };
    },
  };
}

function humanLine(item: CaseRecord | SummaryRecord, workDir: string): string | undefined {
  if (item.kind === "summary") {
    return [
      `${item.fixtures} fixtures, ${item.cases} cases: ${item.matched} matched, ${item.notLowered} not lowered,`,
      `${item.accepted} accepted, ${item.defects} known defects, ${item.unexpected} unexpected.`,
      `Outputs are in ${workDir}.`,
    ].join(" ");
  }
  if (item.verdict === "parity") return undefined;
  const observed = "message" in item.observed
    ? `${item.observed.outcome}: ${item.observed.message}`
    : "detail" in item.observed
      ? `${item.observed.outcome}: ${item.observed.detail}`
      : item.observed.outcome;
  const why = item.reference === undefined ? `expected ${item.expected.outcome}` : item.reference;
  return `${item.verdict}\t${item.fixture} (${item.mode})\t${observed}\t${why}`;
}

async function run(): Promise<number> {
  const { command, wesleyRepo, wesleyBin, workDir, expectations: expectationsFile = committedExpectations } =
    parseOptions(args);
  if (command === "help") {
    console.log(human ? help : record("help", help));
    if (!human) for (const schema of schemas) console.log(record("schema", schema));
    return 0;
  }
  if (command === "schema") {
    if (human) console.log(JSON.stringify(schemas, null, 2));
    else for (const schema of schemas) console.log(record("schema", schema));
    return 0;
  }
  if (wesleyRepo === undefined || wesleyBin === undefined) {
    throw new Error("--wesley-repo and --wesley-bin are required");
  }
  const expectations = readExpectations(await Bun.file(expectationsFile).text());
  const out = workDir ?? await mkdtemp(join(tmpdir(), "wesley-typescript-parity-"));
  await mkdir(out, { recursive: true });
  const head = await spawn(["git", "-C", wesleyRepo, "rev-parse", "HEAD"], out);
  if (head.code !== 0) throw new Error(`Could not read the Wesley revision: ${head.stderr.trim()}`);
  if (head.stdout.trim() !== expectations.wesley.revision) {
    throw new Error(
      `The Wesley checkout is at ${head.stdout.trim()}, but the expectations are for ${expectations.wesley.revision}`,
    );
  }
  let ok = false;
  for await (const item of runParity(processPorts(wesleyRepo, wesleyBin, out), expectations)) {
    if (item.kind === "summary") ok = item.ok;
    const line = human ? humanLine(item, out) : JSON.stringify(item);
    if (line !== undefined) console.log(line);
  }
  return ok ? 0 : 1;
}

try {
  process.exitCode = await run();
} catch (problem) {
  const message = problem instanceof Error ? problem.message : String(problem);
  console.error(human ? message : record("error", message));
  process.exitCode = 2;
}
