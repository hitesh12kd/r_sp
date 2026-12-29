import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { z } from "zod";
import {
  createSupabaseServerClient,
  createSupabaseServiceClient,
  isAuthorizedAdmin,
} from "@/lib/supabase/server";
import {
  sendDateResponseNotification,
  sendProposalResponseNotification,
} from "@/lib/email";
import type { DateResponseRecord, ProposalResponseRecord } from "@/lib/validations";

const notifySchema = z.object({
  type: z.enum(["date", "proposal"]),
  recordId: z.string().uuid(),
});

function hasValidInternalSecret(request: Request): boolean {
  const configured = process.env.INTERNAL_NOTIFICATION_SECRET;
  const supplied = request.headers.get("x-notification-secret");
  if (!configured || !supplied) return false;
  const a = Buffer.from(configured);
  const b = Buffer.from(supplied);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

// POST /api/notifications — Protected (internal secret OR authenticated admin).
// Allows re-sending a notification for a persisted database record.
export async function POST(request: Request) {
  let authorized = hasValidInternalSecret(request);

  if (!authorized) {
    const authClient = await createSupabaseServerClient();
    if (authClient) {
      const {
        data: { user },
      } = await authClient.auth.getUser();
      authorized = isAuthorizedAdmin(user);
    }
  }

  if (!authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = notifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Provide a valid type ('date' | 'proposal') and recordId UUID." },
      { status: 400 }
    );
  }

  const supabase = createSupabaseServiceClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase service credentials are not configured." },
      { status: 503 }
    );
  }

  if (parsed.data.type === "date") {
    const { data, error } = await supabase
      .from("date_responses")
      .select("*")
      .eq("id", parsed.data.recordId)
      .maybeSingle<DateResponseRecord>();

    if (error || !data) {
      return NextResponse.json(
        { error: "Date response not found." },
        { status: 404 }
      );
    }

    const result = await sendDateResponseNotification(data);
    return NextResponse.json(result, { status: result.sent ? 200 : 502 });
  }

  const { data, error } = await supabase
    .from("proposal_responses")
    .select("*")
    .eq("id", parsed.data.recordId)
    .maybeSingle<ProposalResponseRecord>();

  if (error || !data) {
    return NextResponse.json(
      { error: "Proposal response not found." },
      { status: 404 }
    );
  }

  const result = await sendProposalResponseNotification(data);
  return NextResponse.json(result, { status: result.sent ? 200 : 502 });
}
