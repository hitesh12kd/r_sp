import { Resend } from "resend";
import { escapeHtml, formatDateOnly, formatTimestamp, getActivityMeta } from "@/lib/utils";
import type { DateResponseRecord, ProposalResponseRecord } from "@/lib/validations";
import { websiteConfig } from "@/config/website";

export interface EmailResult {
  sent: boolean;
  reason?: string;
}

function getResendConfig() {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFICATION_TO_EMAIL;
  const from =
    process.env.RESEND_FROM_EMAIL || "New Year Surprise <onboarding@resend.dev>";

  if (!apiKey || !to) {
    return null;
  }

  return { client: new Resend(apiKey), to, from };
}

function wrapEmailLayout(title: string, subtitle: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:32px 16px;background-color:#110A1D;font-family:Georgia,serif;color:#F7F2EC;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#1A102B;border:1px solid rgba(223,196,150,0.22);border-radius:18px;overflow:hidden;">
    <tr>
      <td style="padding:36px 32px 20px;text-align:center;background:linear-gradient(180deg,rgba(212,140,160,0.14),rgba(26,16,43,0));">
        <p style="margin:0 0 8px;font-family:Arial,sans-serif;font-size:11px;letter-spacing:0.24em;text-transform:uppercase;color:#DFC496;">${escapeHtml(subtitle)}</p>
        <h1 style="margin:0;font-size:28px;font-weight:400;color:#F7F2EC;line-height:1.25;">${escapeHtml(title)}</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:8px 32px 32px;font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#E8DFD6;">
        ${bodyHtml}
      </td>
    </tr>
    <tr>
      <td style="padding:18px 32px;border-top:1px solid rgba(255,255,255,0.08);text-align:center;font-family:Arial,sans-serif;font-size:12px;color:#A79AB4;">
        Sent privately from your New Year ${websiteConfig.year} surprise experience.
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function renderRow(label: string, value: string): string {
  return `<tr>
    <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.07);color:#B8A4D9;font-size:13px;width:40%;vertical-align:top;">${escapeHtml(label)}</td>
    <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.07);color:#F7F2EC;font-size:14px;vertical-align:top;">${escapeHtml(value)}</td>
  </tr>`;
}

export async function sendDateResponseNotification(
  record: DateResponseRecord
): Promise<EmailResult> {
  const cfg = getResendConfig();
  if (!cfg) {
    return { sent: false, reason: "Email notifications are not configured." };
  }

  const vibe = getActivityMeta(record.activity);
  const invitationLabel =
    record.invitation_choice === "obviously_yes"
      ? "Obviously YES"
      : record.invitation_choice === "tell_me_more"
        ? "Tell me more first (then planned)"
        : "YES!";

  const bodyHtml = `
    <p style="margin:0 0 18px;color:#DFC496;">${escapeHtml(websiteConfig.herName)} just planned your 2027 date.</p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
      ${renderRow("Response Type", "Date Planner Submission")}
      ${renderRow("Invitation Answer", invitationLabel)}
      ${renderRow("Preferred Date", formatDateOnly(record.selected_date))}
      ${renderRow("Date Vibe", `${vibe.emoji} ${vibe.label}`)}
      ${renderRow("Favourite Food", record.favourite_food || "—")}
      ${renderRow("Submitted At", formatTimestamp(record.submitted_at))}
    </table>
    <div style="margin-top:20px;padding:16px 18px;background:rgba(12,7,20,0.65);border-left:2px solid #D48CA0;border-radius:8px;">
      <p style="margin:0 0 6px;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#B8A4D9;">Personal Message</p>
      <p style="margin:0;white-space:pre-wrap;color:#F7F2EC;">${escapeHtml(
        record.personal_message || "No extra note added."
      )}</p>
    </div>
  `;

  try {
    const { error } = await cfg.client.emails.send({
      from: cfg.from,
      to: cfg.to,
      subject: `She planned your 2027 date — ${vibe.label} (${formatDateOnly(record.selected_date)})`,
      html: wrapEmailLayout(
        "Date Planner Response",
        "New Year 2027 Surprise",
        bodyHtml
      ),
      text: [
        "Date Planner Submission",
        `Invitation Answer: ${invitationLabel}`,
        `Preferred Date: ${formatDateOnly(record.selected_date)}`,
        `Date Vibe: ${vibe.label}`,
        `Favourite Food: ${record.favourite_food || "—"}`,
        `Personal Message: ${record.personal_message || "No extra note added."}`,
        `Submitted At: ${formatTimestamp(record.submitted_at)}`,
      ].join("\n"),
    });

    if (error) {
      console.error("[Resend] Date notification error:", error.message);
      return { sent: false, reason: error.message };
    }

    return { sent: true };
  } catch (err) {
    console.error("[Resend] Unexpected error:", err);
    return { sent: false, reason: "Unexpected email delivery failure." };
  }
}

export async function sendProposalResponseNotification(
  record: ProposalResponseRecord
): Promise<EmailResult> {
  const cfg = getResendConfig();
  if (!cfg) {
    return { sent: false, reason: "Email notifications are not configured." };
  }

  const isYes = record.answer === "yes";
  const answerLabel = isYes ? "Yes, I will!" : "I need some time";

  const bodyHtml = `
    <p style="margin:0 0 18px;color:${isYes ? "#DFC496" : "#B8A4D9"};">
      ${escapeHtml(
        isYes
          ? `${websiteConfig.herName} answered YES to your proposal.`
          : `${websiteConfig.herName} shared that she needs some time — respond with warmth and patience.`
      )}
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
      ${renderRow("Response Type", "Final Proposal Response")}
      ${renderRow("Her Answer", answerLabel)}
      ${renderRow("Submitted At", formatTimestamp(record.submitted_at))}
    </table>
    <div style="margin-top:20px;padding:16px 18px;background:rgba(12,7,20,0.65);border-left:2px solid ${
      isYes ? "#DFC496" : "#B8A4D9"
    };border-radius:8px;">
      <p style="margin:0 0 6px;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#B8A4D9;">Personal Message</p>
      <p style="margin:0;white-space:pre-wrap;color:#F7F2EC;">${escapeHtml(
        record.personal_message || "No extra note added."
      )}</p>
    </div>
  `;

  try {
    const { error } = await cfg.client.emails.send({
      from: cfg.from,
      to: cfg.to,
      subject: isYes
        ? `Proposal Response: YES, I will! — ${websiteConfig.herName}`
        : `Proposal Response: She needs some time — ${websiteConfig.herName}`,
      html: wrapEmailLayout(
        "Final Proposal Response",
        "New Year 2027 Surprise",
        bodyHtml
      ),
      text: [
        "Final Proposal Response",
        `Her Answer: ${answerLabel}`,
        `Personal Message: ${record.personal_message || "No extra note added."}`,
        `Submitted At: ${formatTimestamp(record.submitted_at)}`,
      ].join("\n"),
    });

    if (error) {
      console.error("[Resend] Proposal notification error:", error.message);
      return { sent: false, reason: error.message };
    }

    return { sent: true };
  } catch (err) {
    console.error("[Resend] Unexpected error:", err);
    return { sent: false, reason: "Unexpected email delivery failure." };
  }
}
