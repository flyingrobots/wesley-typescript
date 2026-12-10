// Compares two TypeScript modules token by token, ignoring only the
// spellings listed in the README under "Parity with Wesley's built-in
// emitters". Anything else is a difference.

export interface ModuleDifference {
  part: "statement" | "comment";
  index: number;
  builtIn: string;
  external: string;
}

export function compareModules(_builtIn: string, _external: string): ModuleDifference | undefined {
  throw new Error("not implemented");
}
