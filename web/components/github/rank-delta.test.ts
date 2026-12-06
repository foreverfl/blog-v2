import { strictEqual } from "node:assert";
import { test } from "vitest";
import { rankDelta } from "./rank-delta";

test("moving up from 5 to 3 shows ▲2", () => {
  strictEqual(rankDelta(5, 3), "▲2");
});

test("moving down from 3 to 5 shows ▼2", () => {
  strictEqual(rankDelta(3, 5), "▼2");
});

test("a repo missing yesterday shows NEW", () => {
  strictEqual(rankDelta(null, 3), "NEW");
});

test("the same rank shows nothing", () => {
  strictEqual(rankDelta(3, 3), "");
});
