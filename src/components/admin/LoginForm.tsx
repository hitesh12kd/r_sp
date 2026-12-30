"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Lock } from "lucide-react";
import {
  createSupabaseBrowserClient,
  isSupabaseClientConfigured,
} from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";

export function LoginForm({ nextPath = "/admin" }: { nextPath?: string }) {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const configured = isSupabaseClientConfigured();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || !configured) return;
    setError(null);

    if (!email.trim() || !password) {
      setError("Please enter your admin email and password.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError("Invalid credentials. Please check your email and password.");
        return;
      }

      const safeNext = nextPath.startsWith("/admin") ? nextPath : "/admin";
      router.push(safeNext);
      router.refresh();
    } catch {
      setError("Unable to sign in right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="velvet-glass w-full max-w-md space-y-5 rounded-3xl p-7 sm:p-9"
    >
      <div className="mb-2 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#dfc496]/35 bg-[#dfc496]/10 text-[#dfc496]">
          <Lock className="h-5 w-5" />
        </div>
        <h1 className="font-serif text-3xl font-light text-[#f7f2ec]">
          Private Access
        </h1>
        <p className="mt-1.5 text-xs text-[#aba0b3]">
          Sign in with your Supabase admin account to view responses.
        </p>
      </div>

      {!configured && (
        <div
          role="alert"
          className="rounded-xl border border-[#dfc496]/35 bg-[#2e2012]/65 px-4 py-3 text-xs leading-relaxed text-[#f3dfbe]"
        >
          Supabase environment variables are not configured yet. Add{" "}
          <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
          <code className="font-mono">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>{" "}
          in <code className="font-mono">.env.local</code>.
        </div>
      )}

      <div>
        <label
          htmlFor="admin-email"
          className="mb-1.5 block text-[11px] font-medium tracking-[0.16em] text-[#dfc496]/90 uppercase"
        >
          Email
        </label>
        <input
          id="admin-email"
          type="email"
          autoComplete="email"
          required
          disabled={!configured || loading}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="min-h-12 w-full rounded-xl border border-white/15 bg-[#12091f]/75 px-4 py-3 text-sm text-[#f7f2ec] placeholder:text-[#8f829c] focus:border-[#dfc496]/60 focus:outline-none focus:ring-2 focus:ring-[#dfc496]/20 disabled:opacity-50"
        />
      </div>

      <div>
        <label
          htmlFor="admin-password"
          className="mb-1.5 block text-[11px] font-medium tracking-[0.16em] text-[#dfc496]/90 uppercase"
        >
          Password
        </label>
        <input
          id="admin-password"
          type="password"
          autoComplete="current-password"
          required
          disabled={!configured || loading}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          className="min-h-12 w-full rounded-xl border border-white/15 bg-[#12091f]/75 px-4 py-3 text-sm text-[#f7f2ec] placeholder:text-[#8f829c] focus:border-[#dfc496]/60 focus:outline-none focus:ring-2 focus:ring-[#dfc496]/20 disabled:opacity-50"
        />
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-[#e07a94]/45 bg-[#46182c]/65 px-3.5 py-2.5 text-xs text-[#f8d7df]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#f09bb0]" />
          <span>{error}</span>
        </div>
      )}

      <Button
        type="submit"
        variant="champagne"
        size="lg"
        fullWidth
        disabled={!configured || loading}
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Signing in...</span>
          </>
        ) : (
          <span>Sign In</span>
        )}
      </Button>
    </form>
  );
}
