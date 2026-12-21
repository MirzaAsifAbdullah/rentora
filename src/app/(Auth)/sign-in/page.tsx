
"use client";

import Link from "next/link";
import { useState } from "react";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { getDashboardPath } from "@/lib/roles";
import { useOAuthErrorToast } from "@/hooks/use-oauth-error";
import { useRouter } from "next/navigation";


export default function SignInPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const router = useRouter();

  // Google round-trip failures come back as ?error=... on this page.
  useOAuthErrorToast();

  const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoading(true);

    try {
      const { data, error } = await authClient.signIn.email({
        email,
        password,
         callbackURL: "/",
      });

      if (error) {
        toast.error(error.message || "Sign in failed!");
        return;
      }

      let role: unknown = data?.user?.role;

      // Fall back to the session endpoint when the sign-in response omits the role field.
      if (!role) {
        const sessionResult = await authClient.getSession();
        role = sessionResult.data?.user?.role;
      }

      toast.success("Signed in successfully!");

      router.replace(getDashboardPath(role));
      router.refresh();
    } catch (err) {
      toast.error("Something went wrong. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        // /dashboard resolves to the caller's role-specific home.
        callbackURL: "/dashboard",
      });

      if (error) {
        toast.error(error.message || "Google sign in failed!");
        setGoogleLoading(false);
      }
      // On success the browser is already navigating to Google, so the
      // button stays in its loading state until the page unloads.
    } catch (err) {
      toast.error("Something went wrong. Please try again.");
      console.error(err);
      setGoogleLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080b16] px-4 py-12">
      <div className="absolute -left-40 -top-40 h-[450px] w-[450px] rounded-full bg-purple-600/25 blur-[130px]" />
      <div className="absolute -bottom-40 -right-40 h-[450px] w-[450px] rounded-full bg-blue-600/25 blur-[130px]" />

      <div className="relative z-10 w-full max-w-md">
        <Link href="/" className="mb-8 block text-center text-4xl font-bold text-white">
          Rentora<span className="text-[#80bd50]">.</span>
        </Link>

        <Card className="rounded-2xl border border-white/10 bg-white/[0.06] ring-0 p-7 shadow-2xl backdrop-blur-2xl sm:p-9 [--card-spacing:0px]">
          <CardContent className="px-0">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500 to-blue-500">
              <LockKeyhole className="h-7 w-7 text-white" />
            </div>

            <h1 className="text-3xl font-bold text-white">Welcome Back!</h1>
            <p className="mt-3 text-sm text-gray-400">
              Sign in to continue with Rentora.
            </p>
          </div>

          <form onSubmit={handleSignIn} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-200">
                Email Address
              </label>

              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />

                <Input
                  type="email"
                  name="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  autoComplete="email"
                  required
                  className="h-12 border-white/10 bg-white/5 pl-11 text-white placeholder:text-gray-500"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-200">
                Password
              </label>

              <div className="relative">
                <LockKeyhole className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />

                <Input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="h-12 border-white/10 bg-white/5 pl-11 pr-12 text-white placeholder:text-gray-500"
                />

                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-gray-400 hover:bg-white/10 hover:text-white"
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </Button>
              </div>
            </div>

            <div className="flex justify-end">
              <Link
                href="/forgot-password"
                className="text-sm font-medium text-purple-400 hover:text-purple-300"
              >
                Forgot Password?
              </Link>
            </div>

            <Button
              type="submit"
              disabled={loading || googleLoading}
              className="h-12 w-full bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600 text-base font-semibold text-white hover:opacity-90"
            >
              {loading ? "Signing In..." : "Sign In"}
            </Button>

            <Button
              type="button"
              variant="outline"
              disabled={loading || googleLoading}
              onClick={handleGoogleSignIn}
              className="h-12 w-full border-white/15 bg-white/5 text-white transition-all hover:border-white/30 hover:bg-white/10 hover:text-white"
            >
              <svg viewBox="0 0 48 48" className="mr-2 h-5 w-5">
                <path
                  fill="#EA4335"
                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                />
                <path
                  fill="#4285F4"
                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 37.94 46.98 31.75 46.98 24.55z"
                />
                <path
                  fill="#FBBC05"
                  d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.93 23.93 0 0 0 0 24c0 3.88.93 7.54 2.56 10.78l7.97-6.19z"
                />
                <path
                  fill="#34A853"
                  d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                />
              </svg>
              {loading ? "Redirecting..." : "Continue with Google"}
            </Button>
          </form>

          <p className="mt-7 text-center text-sm text-gray-400">
            Do not have an account?{" "}
            <Link
              href="/sign-up"
              className="font-semibold text-purple-400 hover:text-purple-300"
            >
              Sign Up
            </Link>
          </p>
          </CardContent>
        </Card>

        <p className="mt-7 text-center text-xs text-gray-500">
          © 2026 Rentora. All rights reserved.
        </p>
      </div>
    </main>
  );
}
