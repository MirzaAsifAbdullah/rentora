import { getAuthToken } from "@/lib/auth-client";

export type ApiAuthOptions = {
  headers?: Record<string, string>;
};

/* Fetch wrapper that attaches Bearer token from Better Auth JWT for Express API calls. */
export async function fetchWithAuth(
  input: RequestInfo | URL,
  init?: RequestInit,
  options?: ApiAuthOptions
): Promise<Response> {
  const token = await getAuthToken();
  const headers = new Headers(init?.headers || {});
  if (options?.headers) {
    for (const [k, v] of Object.entries(options.headers)) {
      headers.set(k, v);
    }
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  return fetch(input, { ...init, headers });
}
