import errorSchema from "../schemas/error.json";
import helpSchema from "../schemas/help.json";
import resultSchema from "../schemas/result.json";
import schemaSchema from "../schemas/schema.json";
import { readIr } from "./ir.ts";
import { emitModels } from "./models.ts";

const help = [
  "Usage: wesley-typescript [--human | --humanize] [IR_FILE | -]",
  "Read Wesley IR from a file or standard input and emit TypeScript declarations.",
  "Use --schema for the JSON Lines output schemas.",
].join("\n");
const schemas = [resultSchema, errorSchema, helpSchema, schemaSchema];

const args = Bun.argv.slice(2);
const human = args.includes("--human") || args.includes("--humanize");
const rest = args.filter((arg) => arg !== "--human" && arg !== "--humanize");

function record(kind: "result" | "error" | "help" | "schema", value: unknown): string {
  return JSON.stringify({
    _schema: { id: `wesley-typescript.cli.${kind}`, version: "1.0.0" },
    kind,
    value,
  });
}

async function run(): Promise<void> {
  if (rest.length > 1) {
    throw new Error("Expected at most one IR input path");
  }
  const input = rest[0];
  if (input === "--help" || input === "-h") {
    console.log(human ? help : record("help", help));
    if (!human) {
      for (const schema of schemas) {
        console.log(record("schema", schema));
      }
    }
    return;
  }
  if (input === "--schema") {
    if (human) {
      console.log(JSON.stringify(schemas, null, 2));
    } else {
      for (const schema of schemas) {
        console.log(record("schema", schema));
      }
    }
    return;
  }
  if (input?.startsWith("-") && input !== "-") {
    throw new Error(`Unknown option ${input}`);
  }
  const ir = readIr(await (input === undefined || input === "-" ? Bun.stdin : Bun.file(input)).text());
  const output = emitModels(ir);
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
