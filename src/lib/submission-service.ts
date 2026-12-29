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
    console.error("[Supabase] date_responses lookup error:", lookupError.message);
    return {
      ok: false,
      status: 500,
      error: "Unable to verify your submission right now. Please try again.",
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

    console.error("[Supabase] date_responses insert error:", insertError.message);
    return {
      ok: false,
      status: 500,
      error: "We couldn't save your answer just yet. Please try again in a moment.",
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
    console.error("[Supabase] proposal_responses lookup error:", lookupError.message);
    return {
      ok: false,
      status: 500,
      error: "Unable to verify your response right now. Please try again.",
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

    console.error(
      "[Supabase] proposal_responses insert error:",
      insertError.message
    );
    return {
      ok: false,
      status: 500,
      error:
        "We couldn't save your response right now. Please try again in a moment.",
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
