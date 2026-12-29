import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

export function isSupabasePublicConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export function isSupabaseServiceConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

/**
 * Cookie-scoped Supabase server client using the anon key.
 * Used for checking authenticated admin sessions.
 */
export async function createSupabaseServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(
        cookiesToSet: { name: string; value: string; options: CookieOptions }[]
      ) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Called from a Server Component where mutating cookies is not allowed.
        }
      },
    },
  });
}

/**
 * Privileged server-only client using the service role key.
 * NEVER import or call this from Client Components.
 */
export function createSupabaseServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    return null;
  }

  return createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

/**
 * Checks whether an authenticated Supabase user is an authorized admin.
 * Honors ADMIN_EMAILS allowlist when configured, or app_metadata.role === 'admin'.
 */
export function isAuthorizedAdmin(user: {
  email?: string | null;
  app_metadata?: Record<string, unknown>;
} | null): boolean {
  if (!user) return false;

  const role = user.app_metadata?.role;
  if (role === "admin") return true;

  const rawAllowlist = process.env.ADMIN_EMAILS ?? "";
  const allowlist = rawAllowlist
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  // If ADMIN_EMAILS is configured, strictly enforce it.
  if (allowlist.length > 0) {
    return Boolean(user.email && allowlist.includes(user.email.toLowerCase()));
  }

  // If neither ADMIN_EMAILS nor app_metadata.role is set, fail closed for security.
  return false;
}
