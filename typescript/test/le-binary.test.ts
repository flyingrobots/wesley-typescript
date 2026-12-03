import { expect, test } from "bun:test";

import {
  decodeColor,
  decodeMakeWidgetVars,
  encodeMakeWidgetVars,
} from "./fixtures/le-binary.generated.ts";
import type { MakeWidgetVars } from "./fixtures/le-binary.generated.ts";

// Emitted by wesley-rust at the signed merge of flyingrobots/wesley-rust#12
// using this test's values, the published IR, and its golden codec runtime.
const rustBytes =
  "02000000c3a9d6ffffff000044c101010100000000000000010000000100000061" +
  "02000000000102000000ceb200010100000000020000000200000001000000feffffff" +
  "00000000010200000000010100000003000000";

const request: MakeWidgetVars = {
  input: {
    label: "é",
    count: -42,
    ratio: -12.25,
    enabled: true,
    color: "GREEN",
    solo: "ONE",
    tags: ["a"],
    nullishTags: [null, "β"],
    maybeTags: null,
    optionalNullishTags: [null],
    matrix: [[1, -2], []],
    optionalMatrix: [null, [3]],
  },
};

test("matches the Rust wire bytes and round-trips the operation input", () => {
  const bytes = encodeMakeWidgetVars(request);
  expect(Buffer.from(bytes).toString("hex")).toBe(rustBytes);
  expect(decodeMakeWidgetVars(bytes)).toEqual({ ok: true, value: request });
});

test("reports trailing bytes and invalid enum discriminants", () => {
  const padded = Uint8Array.from([...encodeMakeWidgetVars(request), 0]);
  expect(decodeMakeWidgetVars(padded)).toMatchObject({
    ok: false,
    error: { message: "trailing bytes after decode" },
  });
  expect(decodeColor(Uint8Array.of(53, 0, 0, 0))).toMatchObject({
    ok: false,
    error: { message: "invalid Color discriminant: 53" },
  });
});
