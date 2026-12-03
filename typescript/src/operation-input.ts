import { isDeepStrictEqual } from "node:util";

import operationSchema from "../schemas/operations.schema.json";
import type { TypeDefinition, TypeReference } from "./generated/ir.ts";
import { compileSchema } from "./ir.ts";

export interface OperationArgument {
  name: string;
  type: TypeReference;
  defaultValue?: unknown;
  directives: Record<string, unknown>;
}

export interface SchemaOperation {
  operationType: "QUERY" | "MUTATION" | "SUBSCRIPTION";
  rootTypeName: string;
  fieldName: string;
  arguments: OperationArgument[];
  resultType: TypeReference;
  directives: Record<string, unknown>;
}

const validate = compileSchema<SchemaOperation[]>(operationSchema);

export function readOperations(text: string, models: TypeDefinition[]): SchemaOperation[] {
  const listing: unknown = JSON.parse(text);
  if (!validate(listing)) {
    throw new Error(`Invalid Wesley operation listing: ${validate.errors?.map((error) => error.message).join(", ") ?? "validation failed"}`);
  }
  validateReferences(listing, models);
  return listing;
}

const builtins = ["Boolean", "Float", "ID", "Int", "String"];

function validateReferences(listing: SchemaOperation[], models: TypeDefinition[]): void {
  const definitions = new Map(models.map((model) => [model.name, model]));
  const known = new Set([...definitions.keys(), ...builtins]);
  const operationKeys = new Set<string>();
  for (const operation of listing) {
    const description = `${operation.rootTypeName}.${operation.fieldName}`;
    const key = `${operation.operationType}:${description}`;
    if (operationKeys.has(key)) {
      throw new Error(`Duplicate operation ${description}`);
    }
    operationKeys.add(key);
    const root = definitions.get(operation.rootTypeName);
    const field = root?.fields?.find((item) => item.name === operation.fieldName);
    if (root?.kind !== "OBJECT" || field === undefined) {
      throw new Error(`Operation ${description} has no matching root field in the IR`);
    }
    const argumentNames = new Set<string>();
    for (const argument of operation.arguments) {
      if (argumentNames.has(argument.name)) {
        throw new Error(`Duplicate argument ${argument.name} in operation ${description}`);
      }
      argumentNames.add(argument.name);
    }
    const missing = [operation.resultType.base, ...operation.arguments.map((arg) => arg.type.base)]
      .find((name) => !known.has(name));
    if (missing !== undefined) {
      throw new Error(`Unknown type ${missing} in operation ${description}`);
    }
    if (!isDeepStrictEqual(typeShape(operation.resultType), typeShape(field.type))) {
      throw new Error(`Result type of operation ${description} does not match the IR`);
    }
    const signature = (args: OperationArgument[]) => args.map((arg) => [
      arg.name, typeShape(arg.type), arg.defaultValue,
    ]);
    if (!isDeepStrictEqual(signature(operation.arguments), signature(field.arguments ?? []))) {
      throw new Error(`Operation arguments for ${description} do not match the IR`);
    }
  }
}

// Normalize the original one-list representation and its modern wrapper list.
function typeShape(type: TypeReference): [string, ...boolean[]] {
  const wrappers = type.listWrappers ?? [];
  if (wrappers.length > 0) {
    return [
      type.base, type.nullable, type.isList,
      ...wrappers.map((wrapper) => wrapper.nullable),
      type.leafNullable ?? true,
    ];
  }
  if (type.isList) {
    return [type.base, type.nullable, true, type.nullable, type.listItemNullable ?? true];
  }
  return [type.base, type.nullable, false];
}

export function bindingOnlyRoots(models: TypeDefinition[], operations: SchemaOperation[]): Set<string> {
  const hidden = new Set(operations.map((operation) => operation.rootTypeName));
  if (hidden.size === 0) {
    return hidden;
  }
  const definitions = new Map(models.map((model) => [model.name, model]));
  const references = models.filter((model) => !hidden.has(model.name)).flatMap(modelReferences);
  for (const operation of operations) {
    references.push(operation.resultType.base, ...operation.arguments.map((arg) => arg.type.base));
  }
  // Retaining one root can make other roots reachable through its fields.
  for (const name of references) {
    if (hidden.delete(name)) {
      const model = definitions.get(name);
      if (model) {
        references.push(...modelReferences(model));
      }
    }
  }
  return hidden;
}

function modelReferences(model: TypeDefinition): string[] {
  return [
    ...(model.fields ?? []).map((field) => field.type.base),
    ...(model.unionMembers ?? []),
    ...(model.implements ?? []),
  ];
}
