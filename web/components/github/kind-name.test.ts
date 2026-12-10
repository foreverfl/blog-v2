import { strictEqual } from "node:assert";
import { test } from "vitest";
import { isKindName } from "./kind-name";

test("lowercase letters pass", () => {
  strictEqual(isKindName("game"), true);
});

test("an uppercase letter fails", () => {
  strictEqual(isKindName("Game"), false);
});

test("a space fails", () => {
  strictEqual(isKindName("data db"), false);
});
