import { redirect } from "next/navigation";
import Link from "next/link";
import { ShieldAlert, Wrench } from "lucide-react";
import {
  createSupabaseServerClient,
  createSupabaseServiceClient,
  isAuthorizedAdmin,
  isSupabasePublicConfigured,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/server";
import { Dashboard } from "@/components/admin/Dashboard";
import type { DateResponseRecord, ProposalResponseRecord } from "@/lib/validations";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!isSupabasePublicConfigured() || !isSupabaseServiceConfigured()) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[radial-gradient(ellipse_at_top,#211338_0%,#110a1d_55%,#0c0716_100%)] p-5 text-[#f7f2ec]">
        <div className="velvet-glass w-full max-w-lg rounded-3xl p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#dfc496]/35 bg-[#dfc496]/12 text-[#dfc496]">
            <Wrench className="h-5 w-5" />
          </div>
          <h1 className="font-serif text-3xl font-light text-[#f7f2ec]">
            Admin Dashboard Setup Required
          </h1>
          <p className="mt-3 text-sm font-light leading-relaxed text-[#d7ccd4]">
            No responses are shown because Supabase credentials are not yet
            connected. Configure these environment variables in{" "}
            <code className="font-mono text-[#dfc496]">.env.local</code> (or Vercel):
          </p>
          <ul className="mt-4 space-y-1.5 rounded-xl border border-white/10 bg-[#12091f]/70 p-4 text-left font-mono text-xs text-[#e7ddd4]">
            <li>NEXT_PUBLIC_SUPABASE_URL</li>
            <li>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</li>
            <li>SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_SECRET_KEY)</li>
            <li>ADMIN_EMAILS</li>
          </ul>
          <p className="mt-4 text-xs text-[#aba0b3]">
            Then run <code className="font-mono">supabase/schema.sql</code> and
            create your admin account in Supabase Auth.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex rounded-full border border-white/15 px-5 py-2 text-xs text-[#f7f2ec] hover:border-[#dfc496]/50"
          >
            Return to experience
          </Link>
        </div>
      </main>
    );
  }

  const authClient = await createSupabaseServerClient();
  if (!authClient) {
    redirect("/admin/login");
  }

  const {
    data: { user },
  } = await authClient.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  if (!isAuthorizedAdmin(user)) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[radial-gradient(ellipse_at_top,#211338_0%,#110a1d_55%,#0c0716_100%)] p-5 text-[#f7f2ec]">
        <div className="velvet-glass w-full max-w-md rounded-3xl p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#d48ca0]/45 bg-[#46182c]/55 text-[#f09bb0]">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <h1 className="font-serif text-3xl font-light text-[#f7f2ec]">
            Access Restricted
          </h1>
          <p className="mt-3 text-sm font-light text-[#d8ced5]">
            This account ({user.email}) is not authorized to view private responses.
          </p>
          <form action="/api/admin/logout" method="POST" className="mt-6">
            <button
              type="submit"
              className="cursor-pointer rounded-full border border-[#dfc496]/35 px-5 py-2 text-xs text-[#f3dfbe] hover:border-[#dfc496]/65"
            >
              Sign out
            </button>
          </form>
        </div>
      </main>
    );
  }

  const serviceClient = createSupabaseServiceClient();
  if (!serviceClient) {
    redirect("/admin/login");
  }

  const [dateRes, proposalRes] = await Promise.all([
    serviceClient
      .from("date_responses")
      .select("*")
      .order("submitted_at", { ascending: false }),
    serviceClient
      .from("proposal_responses")
      .select("*")
      .order("submitted_at", { ascending: false }),
  ]);

  return (
    <Dashboard
      adminEmail={user.email ?? "Admin"}
      initialDateResponses={(dateRes.data ?? []) as DateResponseRecord[]}
      initialProposalResponses={(proposalRes.data ?? []) as ProposalResponseRecord[]}
      initialFetchedAt={new Date().toISOString()}
    />
  );
}
