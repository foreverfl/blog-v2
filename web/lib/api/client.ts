import { RUST_API } from "@/lib/api-base";
import type { paths } from "@/lib/api/schema/rust";
import createClient from "openapi-fetch";

/** Calls the rust api; paths and bodies are checked against openapi.Rust.yaml. */
export const rustApi = createClient<paths>({ baseUrl: RUST_API });
