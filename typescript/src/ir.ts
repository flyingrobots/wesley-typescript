import Ajv from "ajv";
import addFormats from "ajv-formats";

import schema from "../schemas/ir.schema.json";
import type { WesleyDomainEmptyCanonicalIR } from "./generated/ir.ts";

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
    return document;
  }
  const version =
    document && typeof document === "object" && "version" in document
      ? JSON.stringify(document.version)
      : "missing";
  throw new Error(`Invalid Wesley IR (version ${version}): ${ajv.errorsText(validate.errors)}`);
}
