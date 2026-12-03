export interface ReadonlyCollections {
    readonly labels?: readonly (string | number)[] | null;
    readonly byId: ReadonlyMap<number, readonly string[]> | null;
    readonly batches: (readonly string[])[];
}
