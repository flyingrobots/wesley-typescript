import type { Open, ReadonlyStrings } from "../../golden/open_object";

type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends
    (<T>() => T extends B ? 1 : 2) ? true : false;
type Expect<T extends true> = T;
type ExpectFalse<T extends false> = T;

type Known = {
    description?: string | undefined;
    base: string | null;
    code: string;
};
type Expected = {
    [name: string]: unknown;
    description?: string | undefined;
    base: string | null;
    code: string;
};

type MatchesExpected = Expect<Equal<Open, Expected>>;
type ClosedIsDifferent = ExpectFalse<Equal<Open, Known>>;
type IndexAloneIsDifferent = ExpectFalse<Equal<Open, Record<string, unknown>>>;
type IntersectionIsDifferent = ExpectFalse<Equal<Open, Known & Record<string, unknown>>>;

const withExtra: Open = { base: null, code: "ready", another: { arbitrary: true } };
withExtra.description = undefined;
withExtra["extra-text"] = 42;
const base: string | null = withExtra.base;
const code: string = withExtra.code;
const optional: string | undefined = withExtra.description;
const extra: unknown = withExtra["another"];

// @ts-expect-error The string index does not make the required code optional.
const missingCode: Open = { base: null };
// @ts-expect-error Unknown extra values do not widen a known field.
const wrongCode: Open = { base: null, code: 42 };
// @ts-expect-error Omission and undefined do not admit other optional values.
const wrongDescription: Open = { base: "", code: "", description: null };
// @ts-expect-error Extra values require narrowing.
const knownExtra: string = withExtra["another"];

const readOnly: ReadonlyStrings = { "known-key": null, other: "value" };
const known: string | null = readOnly["known-key"];
const indexed: string | null | undefined = readOnly["other"];
// @ts-expect-error The index restricts extra values.
const wrongExtra: ReadonlyStrings = { "known-key": "value", extra: 42 };
// @ts-expect-error The index is readonly.
readOnly["other"] = null;
readOnly["known-key"] = "still a writable named property";
