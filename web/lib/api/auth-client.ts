import { API_AUTH_URL } from "@/lib/api-base";
import type { paths } from "@/lib/api/schema/auth";
import createClient from "openapi-fetch";

/** Calls the auth server; the caller passes the token, since auth-context retries /me after a refresh itself. */
export const authApi = createClient<paths>({ baseUrl: API_AUTH_URL });
