import errorSchema from "../schemas/error.json";
import helpSchema from "../schemas/help.json";
import resultSchema from "../schemas/result.json";
import schemaSchema from "../schemas/schema.json";
import { readIr } from "./ir.ts";
import { emitModels } from "./models.ts";
import { readOperations } from "./operation-input.ts";

const help = [
  "Usage: wesley-typescript [--human | --humanize] [--operations FILE] [IR_FILE | -]",
  "Read Wesley IR from a file or standard input and emit TypeScript declarations.",
  "Use --schema for the JSON Lines output schemas.",
].join("\n");
const schemas = [resultSchema, errorSchema, helpSchema, schemaSchema];

const args = Bun.argv.slice(2);
const human = args.includes("--human") || args.includes("--humanize");

function record(kind: "result" | "error" | "help" | "schema", value: unknown): string {
  return JSON.stringify({
    _schema: { id: `wesley-typescript.cli.${kind}`, version: "1.0.0" },
    kind,
    value,
  });
}

function parseOptions(args: string[]): { command: "help" | "schema" | "emit"; input?: string; operations?: string } {
  const options: ReturnType<typeof parseOptions> = { command: "emit" };
  const argumentsInOrder = args.values();
  for (const arg of argumentsInOrder) {
    switch (arg) {
      case "--human":
      case "--humanize":
        break;
      case "--help":
      case "-h":
        return { command: "help" };
      case "--schema":
        return { command: "schema" };
      case "--operations": {
        if (options.operations !== undefined) {
          throw new Error("--operations may be passed once");
        }
        const path = argumentsInOrder.next().value;
        if (path === undefined || path.startsWith("-")) {
          throw new Error("--operations requires a file path");
        }
        options.operations = path;
        break;
      }
      default:
        if (arg !== "-" && arg.startsWith("-")) {
          throw new Error(`Unknown option ${arg}`);
        }
        if (options.input !== undefined) {
          throw new Error("Expected at most one IR input path");
        }
        options.input = arg;
    }
  }
  return options;
}

async function run(): Promise<void> {
  const { command, input, operations } = parseOptions(args);
  if (command === "help") {
    console.log(human ? help : record("help", help));
    if (!human) {
      for (const schema of schemas) {
        console.log(record("schema", schema));
      }
    }
    return;
  }
  if (command === "schema") {
    if (human) {
      console.log(JSON.stringify(schemas, null, 2));
    } else {
      for (const schema of schemas) {
        console.log(record("schema", schema));
      }
    }
    return;
  }
  const ir = readIr(await (input === undefined || input === "-" ? Bun.stdin : Bun.file(input)).text());
  const listing = operations === undefined ? [] : readOperations(await Bun.file(operations).text());
  const output = emitModels(ir, listing);
  if (human) {
    await Bun.write(Bun.stdout, output);
  } else {
    console.log(record("result", output));
  }
}

try {
  await run();
} catch (problem) {
  const message = problem instanceof Error ? problem.message : String(problem);
  console.error(human ? message : record("error", message));
  process.exitCode = 1;
}
