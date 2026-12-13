import { RUST_API } from "@/lib/api-base";
import type { paths } from "@/lib/api/schema/rust";
import { getValidAccessToken } from "@/lib/auth/token";
import createClient from "openapi-fetch";

/** Calls the rust api; paths and bodies are checked against openapi.Rust.yaml. */
export const rustApi = createClient<paths>({ baseUrl: RUST_API });

rustApi.use({
  async onRequest({ request }) {
    // No token still sends the request: public reads like the like count need none.
    const token = await getValidAccessToken();
    if (token) {
      request.headers.set("Authorization", `Bearer ${token}`);
    }
    return request;
  },
});
