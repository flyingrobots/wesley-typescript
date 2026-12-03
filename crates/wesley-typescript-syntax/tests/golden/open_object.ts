export type Open = {
    [key: string]: unknown;
    description?: string | undefined;
    base: string | null;
    code: string;
};
export type ReadonlyStrings = {
    readonly [extra: string]: string | null;
    "known-key": string | null;
};
