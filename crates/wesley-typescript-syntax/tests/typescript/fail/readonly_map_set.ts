// expect-error: TS2339
/// <reference lib="es2015" />
import type { ReadonlyCollections } from "../../golden/readonly_collections";

declare const model: ReadonlyCollections;
model.byId?.set(7, ["entry"]);
