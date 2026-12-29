import { NextResponse } from "next/server";
import {
  createSupabaseServerClient,
  createSupabaseServiceClient,
  isAuthorizedAdmin,
  isSupabasePublicConfigured,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/server";
import {
  unifiedResponseSchema,
  type DateResponseRecord,
  type ProposalResponseRecord,
} from "@/lib/validations";
import { saveDateResponse, saveProposalResponse } from "@/lib/submission-service";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

// GET /api/responses — Strictly ADMIN ONLY.
export async function GET() {
  if (!isSupabasePublicConfigured() || !isSupabaseServiceConfigured()) {
    return NextResponse.json(
      { error: "Supabase is not configured yet." },
      { status: 503 }
    );
  }

  const authClient = await createSupabaseServerClient();
  if (!authClient) {
    return NextResponse.json({ error: "Auth unavailable." }, { status: 503 });
  }

  const {
    data: { user },
    error: authError,
  } = await authClient.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isAuthorizedAdmin(user)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const serviceClient = createSupabaseServiceClient();
  if (!serviceClient) {
    return NextResponse.json(
      { error: "Database service unavailable." },
      { status: 503 }
    );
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

  if (dateRes.error || proposalRes.error) {
    console.error("[Admin API] Read error:", dateRes.error, proposalRes.error);
    return NextResponse.json(
      { error: "Failed to load responses from Supabase." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    dateResponses: (dateRes.data ?? []) as DateResponseRecord[],
    proposalResponses: (proposalRes.data ?? []) as ProposalResponseRecord[],
    fetchedAt: new Date().toISOString(),
  });
}

// POST /api/responses — Unified validated submission endpoint.
export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`responses:${ip}`, 15, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many attempts. Please wait a moment and try again." },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSec) },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const parsed = unifiedResponseSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        error: firstIssue?.message ?? "Please check your submission fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  if (parsed.data.type === "date") {
    const outcome = await saveDateResponse(parsed.data);
    if (!outcome.ok) {
      return NextResponse.json(
        { error: outcome.error },
        { status: outcome.status }
      );
    }
    return NextResponse.json(
      {
        saved: true,
        duplicate: outcome.duplicate ?? false,
        emailSent: outcome.emailSent ?? false,
        record: {
          id: outcome.data?.id,
          selectedDate: outcome.data?.selected_date,
          activity: outcome.data?.activity,
          favouriteFood: outcome.data?.favourite_food,
          personalMessage: outcome.data?.personal_message,
          submittedAt: outcome.data?.submitted_at,
        },
      },
      { status: outcome.status }
    );
  }

  const outcome = await saveProposalResponse(parsed.data);
  if (!outcome.ok) {
    return NextResponse.json(
      { error: outcome.error },
      { status: outcome.status }
    );
  }
  return NextResponse.json(
    {
      saved: true,
      duplicate: outcome.duplicate ?? false,
      emailSent: outcome.emailSent ?? false,
      record: {
        id: outcome.data?.id,
        answer: outcome.data?.answer,
        personalMessage: outcome.data?.personal_message,
        submittedAt: outcome.data?.submitted_at,
      },
    },
    { status: outcome.status }
  );
}
