import type {
  TypeReference,
  WesleyDomainEmptyCanonicalIR,
} from "./generated/ir.ts";
import { bindingOnlyRoots } from "./operation-input.ts";
import type { SchemaOperation } from "./operation-input.ts";

export type Scalar = "Boolean" | "Int" | "Float" | "String" | "ID";

export type CodecValue =
  | { kind: "option" | "list"; inner: CodecValue }
  | { kind: "scalar"; scalar: Scalar }
  | { kind: "named"; model: string };

export interface CodecField {
  name: string;
  value: CodecValue;
}

export type CodecDefinition =
  | { kind: "enum"; name: string; values: string[] }
  | { kind: "struct"; name: string; fields: CodecField[]; operation: boolean };

const runtimeNames = [
  "CodecError",
  "Reader",
  "Result",
  "Writer",
  "RuntimeCodecError",
  "RuntimeReader",
  "RuntimeWriter",
  "Uint8Array",
];

// Match the published wesley-emit-codec plan's field order and value wrappers.
export function planCodecs(
  ir: WesleyDomainEmptyCanonicalIR,
  operations: SchemaOperation[],
): CodecDefinition[] {
  const hidden = bindingOnlyRoots(ir.types, operations);
  const types = ir.types.filter(
    (model) =>
      !hidden.has(model.name) &&
      model.kind !== "SCALAR" &&
      model.kind !== "UNION",
  );
  const reserved = new Set(runtimeNames);
  const names = new Map(
    types.map((model) => [
      model.name,
      claimName(pascalCase(model.name), reserved),
    ]),
  );
  const defs = types.map((model): CodecDefinition => {
    const name = nameForCodec(model.name, names);
    if (model.kind === "ENUM") {
      return { kind: "enum", name, values: model.enumValues ?? [] };
    }
    return {
      kind: "struct",
      name,
      operation: false,
      fields: (model.fields ?? []).map((field) => ({
        name: field.name,
        value: codecValue(field.type, names),
      })),
    };
  });
  for (const operation of operations) {
    const name = claimName(pascalCase(operation.fieldName) + "Vars", reserved);
    const fields = operation.arguments.map((arg) => {
      if (!arg.type.nullable && Object.hasOwn(arg, "defaultValue")) {
        throw new Error(
          `LE-binary codecs do not support omitted defaults for ${operation.rootTypeName}.${operation.fieldName}(${arg.name}:)`,
        );
      }
      return { name: arg.name, value: codecValue(arg.type, names) };
    });
    defs.push({ kind: "struct", name, fields, operation: true });
  }
  return defs;
}

function codecValue(
  type: TypeReference,
  names: Map<string, string>,
): CodecValue {
  let value = codecLeaf(type.base, names);
  if (!type.isList) {
    return optional(value, type.nullable);
  }
  const wrappers = type.listWrappers ?? [];
  if (wrappers.length === 0) {
    value = {
      kind: "list",
      inner: optional(value, type.listItemNullable ?? true),
    };
    return optional(value, type.nullable);
  }
  value = optional(value, type.leafNullable ?? true);
  for (const wrapper of wrappers.slice(1).reverse()) {
    value = optional({ kind: "list", inner: value }, wrapper.nullable);
  }
  return optional({ kind: "list", inner: value }, type.nullable);
}

function codecLeaf(base: string, names: Map<string, string>): CodecValue {
  switch (base) {
    case "Boolean":
    case "Float":
    case "ID":
    case "Int":
    case "String":
      return { kind: "scalar", scalar: base };
    default:
      return { kind: "named", model: nameForCodec(base, names) };
  }
}

function nameForCodec(name: string, names: Map<string, string>): string {
  const allocated = names.get(name);
  if (allocated === undefined) {
    throw new Error(`No LE-binary codec is defined for ${name}`);
  }
  return allocated;
}

function optional(value: CodecValue, nullable: boolean): CodecValue {
  return nullable ? { kind: "option", inner: value } : value;
}

function pascalCase(name: string): string {
  let result = "";
  let upper = true;
  for (const character of name) {
    const code = character.charCodeAt(0);
    if (
      (code >= 48 && code <= 57) ||
      (code >= 65 && code <= 90) ||
      (code >= 97 && code <= 122)
    ) {
      result += upper ? character.toUpperCase() : character;
      upper = false;
    } else {
      upper = true;
    }
  }
  if (result.length === 0) {
    return "Op";
  }
  return result.charCodeAt(0) >= 48 && result.charCodeAt(0) <= 57
    ? `_${result}`
    : result;
}

function claimName(stem: string, used: Set<string>): string {
  let name = stem;
  let suffix = 2;
  while (used.has(name)) {
    name = `${stem}${suffix}`;
    suffix += 1;
  }
  used.add(name);
  return name;
}
