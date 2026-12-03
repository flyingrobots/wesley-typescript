import { expect, test } from "bun:test";
import { fileURLToPath } from "node:url";

test("bundles TypeScript model generation for the browser", async () => {
  const models = fileURLToPath(new URL("../src/models.ts", import.meta.url));
  const bundle = await Bun.build({ entrypoints: [models], target: "browser" });
  expect(bundle.success).toBe(true);
  expect(bundle.outputs).toHaveLength(1);
});
