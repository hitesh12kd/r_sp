import { redirect } from "next/navigation";
import {
  createSupabaseServerClient,
  isAuthorizedAdmin,
  isSupabasePublicConfigured,
} from "@/lib/supabase/server";
import { LoginForm } from "@/components/admin/LoginForm";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const nextPath = params.next?.startsWith("/admin") ? params.next : "/admin";

  if (isSupabasePublicConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user && isAuthorizedAdmin(user)) {
        redirect(nextPath);
      }
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[radial-gradient(ellipse_at_top,#211338_0%,#110a1d_55%,#0c0716_100%)] p-5">
      <LoginForm nextPath={nextPath} />
    </main>
  );
}
