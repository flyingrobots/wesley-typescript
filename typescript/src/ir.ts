import Ajv from "ajv";
import addFormats from "ajv-formats";

import schema from "../schemas/ir.schema.json";
import type { TypeReference, WesleyDomainEmptyCanonicalIR } from "./generated/ir.ts";

// The published draft-07 schema uses a nested required clause for a property
// declared by the root. Ajv's strictRequired lint disallows that spelling.
const ajv = new Ajv({ allErrors: true, strict: true, strictRequired: false, allowUnionTypes: true });
addFormats(ajv);
const validate = compileSchema<WesleyDomainEmptyCanonicalIR>(schema);

export function compileSchema<T>(document: object) {
  return ajv.compile<T>(document);
}

export function readIr(text: string): WesleyDomainEmptyCanonicalIR {
  const document: unknown = JSON.parse(text);
  if (validate(document)) {
    for (const model of document.types) {
      for (const field of model.fields ?? []) {
        typeLayout(field.type);
        for (const argument of field.arguments ?? []) typeLayout(argument.type);
      }
    }
    for (const directive of document.directiveDefinitions ?? []) {
      for (const argument of directive.arguments ?? []) typeLayout(argument.type);
    }
    return document;
  }
  const version =
    document && typeof document === "object" && "version" in document
      ? JSON.stringify(document.version)
      : "missing";
  throw new Error(`Invalid Wesley IR (version ${version}): ${ajv.errorsText(validate.errors)}`);
}

// The top-level nullable flag represents the outer list. Modern documents
// repeat it on the first wrapper, while legacy lists carry one item flag.
export function typeLayout(type: TypeReference): { leaf: boolean; lists: boolean[] } {
  const [outer, ...inner] = type.listWrappers ?? [];
  if (outer !== undefined) {
    if (!type.isList || outer.nullable !== type.nullable) {
      throw new Error(`Inconsistent outer-list nullability for ${type.base}`);
    }
    return {
      leaf: type.leafNullable ?? true,
      lists: [type.nullable, ...inner.map((wrapper) => wrapper.nullable)],
    };
  }
  return type.isList
    ? { leaf: type.listItemNullable ?? true, lists: [type.nullable] }
    : { leaf: type.nullable, lists: [] };
}
