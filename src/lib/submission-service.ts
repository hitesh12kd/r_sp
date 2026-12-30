import {
  createSupabaseServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/server";
import {
  sendDateResponseNotification,
  sendProposalResponseNotification,
} from "@/lib/email";
import type {
  DateResponseInput,
  DateResponseRecord,
  ProposalResponseInput,
  ProposalResponseRecord,
} from "@/lib/validations";

export interface SubmissionOutcome<T> {
  ok: boolean;
  status: number;
  error?: string;
  duplicate?: boolean;
  data?: T;
  emailSent?: boolean;
}

interface PostgrestLikeError {
  code?: string;
  message: string;
  details?: string | null;
  hint?: string | null;
}

function describeSupabaseError(
  context: string,
  err: PostgrestLikeError,
  fallback: string
): string {
  console.error(`[Supabase] ${context}:`, {
    code: err.code,
    message: err.message,
    details: err.details,
    hint: err.hint,
  });

  const msg = err.message || "";
  const code = err.code || "";
  const isDev = process.env.NODE_ENV !== "production";

  // Actionable dev diagnostics (never expose internal schema details in prod).
  if (isDev) {
    if (
      code === "PGRST205" ||
      code === "42P01" ||
      /could not find the table|does not exist/i.test(msg)
    ) {
      return `Database table is missing — run supabase/schema.sql in your Supabase SQL Editor. (${code || "table"}: ${msg})`;
    }
    if (
      code === "PGRST204" ||
      code === "42703" ||
      /column .* does not exist|schema cache/i.test(msg)
    ) {
      return `Database schema is out of sync — re-run supabase/schema.sql in your Supabase SQL Editor. (${code || "column"}: ${msg})`;
    }
    if (code === "42501" || /permission denied/i.test(msg)) {
      return `Database permission denied — re-run supabase/schema.sql to restore service_role grants. (${code || "perm"}: ${msg})`;
    }
    if (
      code === "PGRST301" ||
      /invalid api key|jwt|unregistered api key/i.test(msg)
    ) {
      return `Supabase rejected the server API key — verify SUPABASE_SERVICE_ROLE_KEY / SUPABASE_SECRET_KEY in .env.local and restart the dev server. (${code || "auth"}: ${msg})`;
    }
    return `${fallback} (${code || "db"}: ${msg})`;
  }

  return fallback;
}

export async function saveDateResponse(
  input: DateResponseInput
): Promise<SubmissionOutcome<DateResponseRecord>> {
  if (!isSupabaseServiceConfigured()) {
    return {
      ok: false,
      status: 503,
      error:
        "The database is not connected yet. Please configure Supabase environment variables before submitting.",
    };
  }

  const supabase = createSupabaseServiceClient();
  if (!supabase) {
    return {
      ok: false,
      status: 503,
      error: "Database service unavailable.",
    };
  }

  // Idempotency check: return existing record if submission_key was already saved.
  const { data: existing, error: lookupError } = await supabase
    .from("date_responses")
    .select("*")
    .eq("submission_key", input.submissionKey)
    .maybeSingle<DateResponseRecord>();

  if (lookupError) {
    return {
      ok: false,
      status: 500,
      error: describeSupabaseError(
        "date_responses lookup error",
        lookupError,
        "Unable to verify your submission right now. Please try again."
      ),
    };
  }

  if (existing) {
    return {
      ok: true,
      status: 200,
      duplicate: true,
      data: existing,
      emailSent: false,
    };
  }

  const { data: inserted, error: insertError } = await supabase
    .from("date_responses")
    .insert({
      selected_date: input.selectedDate,
      activity: input.activity,
      favourite_food: input.favouriteFood ?? "",
      personal_message: input.personalMessage ?? "",
      invitation_choice: input.invitationChoice ?? "yes",
      submission_key: input.submissionKey,
    })
    .select("*")
    .single<DateResponseRecord>();

  if (insertError) {
    // Handle race-condition duplicate submission gracefully via unique constraint (23505)
    if (insertError.code === "23505") {
      const { data: raced } = await supabase
        .from("date_responses")
        .select("*")
        .eq("submission_key", input.submissionKey)
        .maybeSingle<DateResponseRecord>();

      if (raced) {
        return {
          ok: true,
          status: 200,
          duplicate: true,
          data: raced,
          emailSent: false,
        };
      }
    }

    return {
      ok: false,
      status: 500,
      error: describeSupabaseError(
        "date_responses insert error",
        insertError,
        "We couldn't save your answer just yet. Please try again in a moment."
      ),
    };
  }

  // Trigger Resend notification ONLY after confirmed DB save.
  // Never fail the submission if email delivery fails.
  const emailResult = await sendDateResponseNotification(inserted);

  return {
    ok: true,
    status: 201,
    duplicate: false,
    data: inserted,
    emailSent: emailResult.sent,
  };
}

export async function saveProposalResponse(
  input: ProposalResponseInput
): Promise<SubmissionOutcome<ProposalResponseRecord>> {
  if (!isSupabaseServiceConfigured()) {
    return {
      ok: false,
      status: 503,
      error:
        "The database is not connected yet. Please configure Supabase environment variables before submitting.",
    };
  }

  const supabase = createSupabaseServiceClient();
  if (!supabase) {
    return {
      ok: false,
      status: 503,
      error: "Database service unavailable.",
    };
  }

  const { data: existing, error: lookupError } = await supabase
    .from("proposal_responses")
    .select("*")
    .eq("submission_key", input.submissionKey)
    .maybeSingle<ProposalResponseRecord>();

  if (lookupError) {
    return {
      ok: false,
      status: 500,
      error: describeSupabaseError(
        "proposal_responses lookup error",
        lookupError,
        "Unable to verify your response right now. Please try again."
      ),
    };
  }

  if (existing) {
    return {
      ok: true,
      status: 200,
      duplicate: true,
      data: existing,
      emailSent: false,
    };
  }

  const { data: inserted, error: insertError } = await supabase
    .from("proposal_responses")
    .insert({
      answer: input.answer,
      personal_message: input.personalMessage ?? "",
      submission_key: input.submissionKey,
    })
    .select("*")
    .single<ProposalResponseRecord>();

  if (insertError) {
    if (insertError.code === "23505") {
      const { data: raced } = await supabase
        .from("proposal_responses")
        .select("*")
        .eq("submission_key", input.submissionKey)
        .maybeSingle<ProposalResponseRecord>();

      if (raced) {
        return {
          ok: true,
          status: 200,
          duplicate: true,
          data: raced,
          emailSent: false,
        };
      }
    }

    return {
      ok: false,
      status: 500,
      error: describeSupabaseError(
        "proposal_responses insert error",
        insertError,
        "We couldn't save your response right now. Please try again in a moment."
      ),
    };
  }

  const emailResult = await sendProposalResponseNotification(inserted);

  return {
    ok: true,
    status: 201,
    duplicate: false,
    data: inserted,
    emailSent: emailResult.sent,
  };
}
