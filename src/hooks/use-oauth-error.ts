"use client";

import { useEffect } from "react";
import { toast } from "sonner";

/**
 * Better Auth finishes (or fails) an OAuth round-trip by redirecting back to
 * the callback URL with `?error=<code>`, so the failure is only visible in the
 * query string. Surface it as a toast and strip the params so a refresh does
 * not replay it. `useSearchParams` would force a Suspense boundary around the
 * auth pages, so the URL is read straight from `window` instead.
 */
const MESSAGES: Record<string, string> = {
  access_denied: "Google sign-in was cancelled.",
  account_not_linked:
    "That Google account is not linked to a Rentora account yet. Try signing in with your password first.",
  state_not_found: "Your sign-in session expired. Please try again.",
  no_code: "Google did not send back a sign-in code. Please try again.",
  provider_not_found: "Google sign-in is not configured. Please try again.",
  email_not_found: "Your Google account did not share an email address.",
  unable_to_get_user_info: "Could not read your Google profile. Please try again.",
  internal_server_error: "Something went wrong. Please try again.",
};

export function useOAuthErrorToast() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("error");
    if (!code) return;

    const description = params.get("error_description");
    toast.error(MESSAGES[code] ?? description ?? "Google sign-in failed. Please try again.");

    params.delete("error");
    params.delete("error_description");
    const query = params.toString();
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`,
    );
  }, []);
}
