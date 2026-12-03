import { compileFromFile } from "json-schema-to-typescript";
import { fileURLToPath } from "node:url";

const schema = new URL("../schemas/ir.schema.json", import.meta.url);
const output = new URL("../src/generated/ir.ts", import.meta.url);
const types = await compileFromFile(fileURLToPath(schema), {
  bannerComment: "/* Generated from Wesley v0.4.0-alpha.2 schemas/ir.schema.json. Do not edit. */",
  unknownAny: true,
});
await Bun.write(output, types);
