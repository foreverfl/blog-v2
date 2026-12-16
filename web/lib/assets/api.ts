import { RUST_API } from "@/lib/api-base";
import { rustApi } from "@/lib/api/client";
import type { components } from "@/lib/api/schema/rust";
import { getValidAccessToken } from "@/lib/auth/token";

export type AssetResponse = components["schemas"]["Assets.Asset"];

// Refresh the token if expired before every request, so a long-idle page
// doesn't send a stale token and get stuck on 401.
async function authHeader() {
  const token = await getValidAccessToken();
  return { Authorization: `Bearer ${token}` };
}

/**
 * List the buckets this environment can use.
 *
 * @returns the bucket names and the default one; throws on a non-2xx
 */
export async function listBuckets() {
  const { data, response } = await rustApi.GET("/assets/buckets");
  if (!data) {
    throw new Error(`GET /assets/buckets: ${response.status}`);
  }
  return data;
}

// Multipart body, so this bypasses rustApi, which sends JSON bodies.
// No manual Content-Type: the browser sets the multipart boundary itself.
export async function uploadAssets(
  bucket: string,
  files: File[],
): Promise<AssetResponse[]> {
  const formData = new FormData();
  for (const file of files) {
    formData.append("file", file);
  }
  const params = new URLSearchParams({ bucket });
  const res = await fetch(`${RUST_API}/assets?${params}`, {
    method: "POST",
    headers: await authHeader(),
    body: formData,
  });
  if (!res.ok) {
    throw new Error(`Upload failed (${res.status}): ${await res.text()}`);
  }
  return res.json();
}

/**
 * Delete an asset and its stored object.
 *
 * @param id - asset id
 * @returns nothing on 204; throws on a non-2xx
 */
export async function deleteAsset(id: string): Promise<void> {
  const { response } = await rustApi.DELETE("/assets/{id}", {
    params: { path: { id } },
  });
  if (!response.ok) {
    throw new Error(`DELETE /assets/${id}: ${response.status}`);
  }
}

/**
 * List one page of assets in a bucket.
 *
 * @param bucket - "blog"
 * @param page - 1-based page number
 * @param perPage - page size, 20 by default
 * @returns the page of items with total, page and per_page; throws on a non-2xx
 */
export async function listAssets(bucket: string, page: number, perPage = 20) {
  const { data, response } = await rustApi.GET("/assets", {
    params: { query: { bucket, page, per_page: perPage } },
  });
  if (!data) {
    throw new Error(`GET /assets: ${response.status}`);
  }
  return data;
}
