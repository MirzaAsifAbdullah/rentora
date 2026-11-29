import { auth } from "@/lib/auth"; // The app's Better Auth instance.
import { toNextJsHandler } from "better-auth/next-js";

export const { POST, GET } = toNextJsHandler(auth);