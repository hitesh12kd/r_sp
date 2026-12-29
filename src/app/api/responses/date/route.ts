import { NextResponse } from "next/server";
import { dateResponseSchema } from "@/lib/validations";
import { saveDateResponse } from "@/lib/submission-service";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`date:${ip}`, 10, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many attempts. Please pause for a moment and try again." },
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

  const parsed = dateResponseSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        error: firstIssue?.message ?? "Please complete the required fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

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
