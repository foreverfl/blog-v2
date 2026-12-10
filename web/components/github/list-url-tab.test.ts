import { strictEqual } from "node:assert";
import { test } from "vitest";
import { listUrl } from "./list-url";

test("no tab reads the overall ranking", () => {
  strictEqual(listUrl({ offset: 0 }), "/github/overall?limit=100&offset=0");
});

test("the trending-daily tab reads trending with since=daily", () => {
  strictEqual(
    listUrl({ offset: 0, tab: "trending-daily" }),
    "/github/trending?since=daily&limit=100&offset=0",
  );
});

test("the trending-monthly tab reads trending with since=monthly", () => {
  strictEqual(
    listUrl({ offset: 0, tab: "trending-monthly" }),
    "/github/trending?since=monthly&limit=100&offset=0",
  );
});
