import operationSchema from "../schemas/operations.schema.json";
import type { TypeReference } from "./generated/ir.ts";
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

export function readOperations(text: string): SchemaOperation[] {
  const listing: unknown = JSON.parse(text);
  if (validate(listing)) {
    return listing;
  }
  throw new Error(`Invalid Wesley operation listing: ${validate.errors?.map((error) => error.message).join(", ") ?? "validation failed"}`);
}
