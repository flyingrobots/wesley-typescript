/* Generated from Wesley 713a6cd0 schemas/ir.schema.json. Do not edit. */

/**
 * Normalized semantic representation of GraphQL SDL. Preserves types, fields, and directives without target-specific semantics.
 */
export interface WesleyDomainEmptyCanonicalIR {
  version: "1.0.0" | "1.1.0";
  metadata?: Metadata;
  types: TypeDefinition[];
  /**
   * In IR 1.1.0, directive applications keyed by enum, then member name.
   */
  enumValueDirectives?: {
    [k: string]: {
      [k: string]: DirectiveApplication[];
    };
  };
  /**
   * Directive definitions declared in the schema document, sorted by canonical name. Absent when the schema declares none.
   */
  directiveDefinitions?: DirectiveDefinition[];
  /**
   * Directive applications on the schema definition or extensions, omitted when empty.
   */
  schemaDirectives?: DirectiveMap;
}
export interface Metadata {
  sourceHash?: string | null;
  generatedAt?: string | null;
  units?: UnitMeta[];
}
export interface UnitMeta {
  id: string;
  package?: string;
  hash: string;
  [k: string]: unknown;
}
export interface TypeDefinition {
  name: string;
  kind: "OBJECT" | "INTERFACE" | "UNION" | "ENUM" | "SCALAR" | "INPUT_OBJECT";
  description?: string;
  directives: DirectiveMap;
  fields?: Field[];
  enumValues?: string[];
  implements?: string[];
  unionMembers?: string[];
  [k: string]: unknown;
}
/**
 * Generic map of directive name to arguments object or boolean true.
 */
export interface DirectiveMap {
  [k: string]:
    | {
        [k: string]: unknown;
      }
    | boolean
    | string
    | number
    | unknown[];
}
export interface Field {
  name: string;
  description?: string;
  type: TypeReference;
  arguments?: InputValueDefinition[];
  /**
   * The declared default for an input field, in the same JSON form as directive argument values.
   */
  defaultValue?: unknown;
  directives: DirectiveMap;
  [k: string]: unknown;
}
export interface TypeReference {
  base: string;
  nullable: boolean;
  isList: boolean;
  listItemNullable?: boolean;
  listWrappers?: TypeListWrapper[];
  leafNullable?: boolean;
  [k: string]: unknown;
}
export interface TypeListWrapper {
  nullable: boolean;
}
export interface InputValueDefinition {
  name: string;
  description?: string;
  type: TypeReference;
  /**
   * The declared default, in the same JSON form as directive argument values.
   */
  defaultValue?: unknown;
  directives: DirectiveMap;
}
export interface DirectiveApplication {
  name: string;
  arguments: {
    [k: string]: unknown;
  };
}
export interface DirectiveDefinition {
  name: string;
  description?: string;
  /**
   * Declared arguments, in declaration order.
   */
  arguments?: InputValueDefinition[];
  /**
   * Sorted, unique locations where the directive may be used.
   *
   * @minItems 1
   */
  locations: [
    (
      | "ARGUMENT_DEFINITION"
      | "ENUM"
      | "ENUM_VALUE"
      | "FIELD"
      | "FIELD_DEFINITION"
      | "FRAGMENT_DEFINITION"
      | "FRAGMENT_SPREAD"
      | "INLINE_FRAGMENT"
      | "INPUT_FIELD_DEFINITION"
      | "INPUT_OBJECT"
      | "INTERFACE"
      | "MUTATION"
      | "OBJECT"
      | "QUERY"
      | "SCALAR"
      | "SCHEMA"
      | "SUBSCRIPTION"
      | "UNION"
      | "VARIABLE_DEFINITION"
    ),
    ...(
      | "ARGUMENT_DEFINITION"
      | "ENUM"
      | "ENUM_VALUE"
      | "FIELD"
      | "FIELD_DEFINITION"
      | "FRAGMENT_DEFINITION"
      | "FRAGMENT_SPREAD"
      | "INLINE_FRAGMENT"
      | "INPUT_FIELD_DEFINITION"
      | "INPUT_OBJECT"
      | "INTERFACE"
      | "MUTATION"
      | "OBJECT"
      | "QUERY"
      | "SCALAR"
      | "SCHEMA"
      | "SUBSCRIPTION"
      | "UNION"
      | "VARIABLE_DEFINITION"
    )[]
  ];
  repeatable: boolean;
}
