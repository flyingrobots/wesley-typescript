import { expect, test } from "bun:test";

import type { Field, InputValueDefinition } from "../src/generated/ir.ts";
import { readIr } from "../src/ir.ts";

test("accepts scalar defaults without narrowing them to objects", () => {
  const fieldDefault: Field["defaultValue"] = 10;
  const argumentDefault: InputValueDefinition["defaultValue"] = 20;
  const type = { base: "Int", nullable: false, isList: false };
  const ir = readIr(JSON.stringify({
    version: "1.0.0",
    types: [{
      name: "Query",
      kind: "OBJECT",
      directives: {},
      fields: [{
        name: "limit",
        type,
        directives: {},
        defaultValue: fieldDefault,
        arguments: [{ name: "count", type, directives: {}, defaultValue: argumentDefault }],
      }],
    }],
  }));
  const field = ir.types[0]?.fields?.[0];
  expect(field?.defaultValue).toBe(10);
  expect(field?.arguments?.[0]?.defaultValue).toBe(20);
});
