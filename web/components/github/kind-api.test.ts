import { strictEqual } from "node:assert";
import { test } from "vitest";
import { repoKindUrl } from "./kind-api";

test("owner/repo becomes the repo's kind path", () => {
  strictEqual(
    repoKindUrl("kubernetes/kubernetes"),
    "/github/repos/kubernetes/kubernetes/kind",
  );
});
