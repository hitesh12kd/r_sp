import { z } from "zod";

export const DATE_ACTIVITY_IDS = ["cafe", "movie", "dinner", "surprise"] as const;
export const INVITATION_CHOICES = ["yes", "obviously_yes", "tell_me_more"] as const;
export const PROPOSAL_ANSWERS = ["yes", "need_time"] as const;

const dateStringSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Please pick a valid date in 2027.")
  .refine((val) => {
    const [y, m, d] = val.split("-").map(Number);
    if (y !== 2027) return false;
    const dt = new Date(Date.UTC(y, m - 1, d));
    return (
      dt.getUTCFullYear() === y &&
      dt.getUTCMonth() === m - 1 &&
      dt.getUTCDate() === d
    );
  }, "Please choose a valid calendar date in 2027.");

export const dateResponseSchema = z.object({
  selectedDate: dateStringSchema,
  activity: z.enum(DATE_ACTIVITY_IDS, {
    errorMap: () => ({ message: "Please choose a date vibe." }),
  }),
  favouriteFood: z
    .string()
    .trim()
    .max(160, "Keep your favourite food under 160 characters.")
    .optional()
    .default(""),
  personalMessage: z
    .string()
    .trim()
    .max(1500, "Please keep your message under 1,500 characters.")
    .optional()
    .default(""),
  invitationChoice: z.enum(INVITATION_CHOICES).optional().default("yes"),
  submissionKey: z.string().uuid("Invalid submission token."),
});

export const proposalResponseSchema = z.object({
  answer: z.enum(PROPOSAL_ANSWERS, {
    errorMap: () => ({ message: "Please choose one of the two options." }),
  }),
  personalMessage: z
    .string()
    .trim()
    .max(2000, "Please keep your message under 2,000 characters.")
    .optional()
    .default(""),
  submissionKey: z.string().uuid("Invalid submission token."),
});

export const unifiedResponseSchema = z.discriminatedUnion("type", [
  dateResponseSchema.extend({ type: z.literal("date") }),
  proposalResponseSchema.extend({ type: z.literal("proposal") }),
]);

export type DateResponseInput = z.infer<typeof dateResponseSchema>;
export type ProposalResponseInput = z.infer<typeof proposalResponseSchema>;

export interface DateResponseRecord {
  id: string;
  selected_date: string;
  activity: (typeof DATE_ACTIVITY_IDS)[number];
  favourite_food: string;
  personal_message: string;
  invitation_choice: (typeof INVITATION_CHOICES)[number];
  submission_key: string;
  submitted_at: string;
}

export interface ProposalResponseRecord {
  id: string;
  answer: (typeof PROPOSAL_ANSWERS)[number];
  personal_message: string;
  submission_key: string;
  submitted_at: string;
}
