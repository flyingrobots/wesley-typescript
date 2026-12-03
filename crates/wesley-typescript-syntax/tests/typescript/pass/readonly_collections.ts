/// <reference lib="es2015" />
import type { ReadonlyCollections } from "../../golden/readonly_collections";

const labels: readonly (string | number)[] = ["one", 2];
const values: readonly string[] = ["entry"];
const byId: ReadonlyMap<number, readonly string[]> = new Map([[1, values]]);
const model: ReadonlyCollections = { labels, byId, batches: [values] };
const withoutLabels: ReadonlyCollections = { byId: null, batches: [] };
const nullableLabels: ReadonlyCollections = { labels: null, byId, batches: [] };
void [model, withoutLabels, nullableLabels];
