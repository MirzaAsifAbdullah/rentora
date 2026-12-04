import {
  inferAdditionalFields,
  inferOrgAdditionalFields,
  organizationClient,
  jwtClient,
} from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react"
import { auth } from "./auth";
export const authClient = createAuthClient({
  /** Use the current origin in the browser (works on any port/domain). */
  baseURL:
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.BETTER_AUTH_URL || "http://localhost:3000",
  plugins: [
    inferAdditionalFields<typeof auth>(),
    organizationClient({
      schema: inferOrgAdditionalFields<typeof auth>(),
    }),
    jwtClient(),
  ],
});

export const { signIn, signUp, signOut, useSession } = authClient;

/* Gets a JWT for calling the Express API; returns null if the user is not signed in. */
export async function getAuthToken(): Promise<string | null> {
  try {
    const response = await authClient.$fetch<{ token: string }>("/token", {
      method: "GET",
    });
    if (response.error || !response.data?.token) {
      return null;
    }
    return response.data.token;
  } catch {
    return null;
  }
}
