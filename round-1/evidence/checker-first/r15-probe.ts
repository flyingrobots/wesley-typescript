// Checker probe for R-15's example: does a `structuredClone` of an
// `Expectations` value type-check when assigned to `Record<string, unknown>`?
// Run: <head>/node_modules/.bin/tsc --noEmit --strict --target es2022 --lib es2022,dom --skipLibCheck r15-probe.ts
interface Expectations {
  wesley: { repository: string; revision: string };
  notLowered: string[];
  differences: { fixtures: string[] }[];
}

declare const expectations: Expectations;

// R-15's example.
export const viaClone: Record<string, unknown> = structuredClone(expectations);

// An alternative with no cast and no annotation.
export const viaSpread = { ...structuredClone(expectations), wesley: { repository: "example/wesley", revision: "main" } };
