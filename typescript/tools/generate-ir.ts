import { compile } from "json-schema-to-typescript";

import schema from "../schemas/ir.schema.json";

const output = new URL("../src/generated/ir.ts", import.meta.url);
const { Field, InputValueDefinition } = schema.definitions;
// The original schema leaves these values unconstrained. The type generator
// otherwise treats a node with documentation and no type as an object.
const declarationSchema: Record<string, unknown> = {
  ...schema,
  properties: {
    ...schema.properties,
    // A $ref with a sibling description would otherwise become a copy named
    // DirectiveMap1.
    schemaDirectives: { description: schema.properties.schemaDirectives.description, tsType: "DirectiveMap" },
  },
  definitions: {
    ...schema.definitions,
    Field: {
      ...Field,
      properties: {
        ...Field.properties,
        defaultValue: { ...Field.properties.defaultValue, tsType: "unknown" },
      },
    },
    InputValueDefinition: {
      ...InputValueDefinition,
      properties: {
        ...InputValueDefinition.properties,
        defaultValue: { ...InputValueDefinition.properties.defaultValue, tsType: "unknown" },
      },
    },
  },
};
const types = await compile(declarationSchema, schema.title, {
  bannerComment: "/* Generated from Wesley 713a6cd0 schemas/ir.schema.json. Do not edit. */",
  unknownAny: true,
});
await Bun.write(output, types);
