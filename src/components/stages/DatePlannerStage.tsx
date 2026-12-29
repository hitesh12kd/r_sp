"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, ArrowRight, Check, Heart, Loader2 } from "lucide-react";
import { websiteConfig, type DateActivityId } from "@/config/website";
import { StageBackdrop } from "@/components/ui/StageBackdrop";
import { AmbientCanvas } from "@/components/ui/AmbientCanvas";
import { DatePickerField } from "@/components/ui/DatePickerField";
import { Button } from "@/components/ui/Button";
import { cn, createSubmissionKey, formatDateOnly, getActivityMeta } from "@/lib/utils";
import type { InvitationChoice } from "@/components/stages/DateInvitationStage";

export interface SavedDateSummary {
  id?: string;
  selectedDate: string;
  activity: DateActivityId;
  favouriteFood: string;
  personalMessage: string;
  submittedAt: string;
}

interface DatePlannerStageProps {
  invitationChoice: InvitationChoice | null;
  savedSummary: SavedDateSummary | null;
  onSaved: (summary: SavedDateSummary) => void;
  onNext: () => void;
}

export function DatePlannerStage({
  invitationChoice,
  savedSummary,
  onSaved,
  onNext,
}: DatePlannerStageProps) {
  const [selectedDate, setSelectedDate] = React.useState(
    savedSummary?.selectedDate ?? ""
  );
  const [activity, setActivity] = React.useState<DateActivityId | "">(
    savedSummary?.activity ?? ""
  );
  const [favouriteFood, setFavouriteFood] = React.useState(
    savedSummary?.favouriteFood ?? ""
  );
  const [personalMessage, setPersonalMessage] = React.useState(
    savedSummary?.personalMessage ?? ""
  );
  const [submissionKey] = React.useState(() => createSubmissionKey());

  const [dateError, setDateError] = React.useState<string | undefined>();
  const [activityError, setActivityError] = React.useState<string | undefined>();
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [confirmed, setConfirmed] = React.useState<SavedDateSummary | null>(
    savedSummary
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setDateError(undefined);
    setActivityError(undefined);
    setSubmitError(null);

    let hasError = false;
    if (!selectedDate || !/^\d{4}-\d{2}-\d{2}$/.test(selectedDate) || !selectedDate.startsWith("2027-")) {
      setDateError("Please choose a valid preferred date in 2027.");
      hasError = true;
    }
    if (!activity) {
      setActivityError("Please pick a date vibe so I know what to plan.");
      hasError = true;
    }
    if (hasError) return;

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/responses/date", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          selectedDate,
          activity,
          favouriteFood: favouriteFood.trim(),
          personalMessage: personalMessage.trim(),
          invitationChoice: invitationChoice ?? "yes",
          submissionKey,
        }),
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok || !payload?.saved) {
        setSubmitError(
          payload?.error ??
            "We couldn't save your answer right now. Please try again."
        );
        return;
      }

      const summary: SavedDateSummary = {
        id: payload.record?.id,
        selectedDate: payload.record?.selectedDate ?? selectedDate,
        activity: (payload.record?.activity ?? activity) as DateActivityId,
        favouriteFood: payload.record?.favouriteFood ?? favouriteFood.trim(),
        personalMessage:
          payload.record?.personalMessage ?? personalMessage.trim(),
        submittedAt: payload.record?.submittedAt ?? new Date().toISOString(),
      };

      setConfirmed(summary);
      onSaved(summary);
    } catch {
      setSubmitError(
        "Unable to reach the server right now. Please check your connection and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const vibes = websiteConfig.datePlanner.vibes;

  return (
    <section className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-x-hidden px-5 py-24 sm:px-8">
      <StageBackdrop background={websiteConfig.backgrounds.datePlanner} />
      <AmbientCanvas mode="dust" intensity={0.7} />

      <div className="relative z-10 mx-auto w-full max-w-xl">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="mb-8 text-center"
        >
          <p className="mb-3 text-[11px] font-light tracking-[0.26em] text-[#dfc496]/80 uppercase">
            {websiteConfig.datePlanner.eyebrow}
          </p>
          <h2 className="font-serif text-[clamp(2.1rem,6vw,3.3rem)] font-light leading-tight text-[#f7f2ec]">
            {websiteConfig.datePlanner.heading}{" "}
            <Heart className="mb-1 inline-block h-6 w-6 fill-[#d48ca0] text-[#d48ca0]" />
          </h2>
          <p className="mx-auto mt-2.5 max-w-md text-sm font-light text-[#dbd1c9]/80">
            {websiteConfig.datePlanner.subtitle}
          </p>
        </motion.div>

        <AnimatePresence mode="wait">
          {confirmed ? (
            /* Confirmed state — shown ONLY after backend confirms save */
            <motion.div
              key="date-confirmed"
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="velvet-glass rounded-3xl px-6 py-9 text-center sm:px-9"
            >
              <motion.div
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.12 }}
                className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-[#dfc496]/45 bg-[#dfc496]/15 text-[#dfc496]"
              >
                <Check className="h-6 w-6" />
              </motion.div>

              <h3 className="font-[family-name:var(--font-script)] text-4xl text-[#dfc496] sm:text-[2.6rem]">
                {websiteConfig.datePlanner.confirmedTitle}{" "}
                <Heart className="mb-1 inline-block h-5 w-5 fill-[#d48ca0] text-[#d48ca0]" />
              </h3>

              <p className="mt-2.5 text-sm font-light leading-relaxed text-[#e5dbd2]/88">
                {websiteConfig.datePlanner.confirmedBody}
              </p>

              {/* Saved summary recap */}
              <div className="mt-7 space-y-2.5 rounded-2xl border border-white/10 bg-[#12091e]/60 p-5 text-left text-sm">
                <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] pb-2.5">
                  <span className="text-xs tracking-[0.12em] text-[#b8a4d9] uppercase">
                    Date
                  </span>
                  <span className="text-[#f7f2ec]">
                    {formatDateOnly(confirmed.selectedDate)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] pb-2.5">
                  <span className="text-xs tracking-[0.12em] text-[#b8a4d9] uppercase">
                    Vibe
                  </span>
                  <span className="text-[#f7f2ec]">
                    {getActivityMeta(confirmed.activity).emoji}{" "}
                    {getActivityMeta(confirmed.activity).label}
                  </span>
                </div>
                {confirmed.favouriteFood && (
                  <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] pb-2.5">
                    <span className="text-xs tracking-[0.12em] text-[#b8a4d9] uppercase">
                      Food
                    </span>
                    <span className="text-[#f7f2ec]">{confirmed.favouriteFood}</span>
                  </div>
                )}
                {confirmed.personalMessage && (
                  <div className="pt-1">
                    <span className="block text-xs tracking-[0.12em] text-[#b8a4d9] uppercase">
                      Note
                    </span>
                    <p className="mt-1 whitespace-pre-wrap font-light text-[#e7ddd4]">
                      {confirmed.personalMessage}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-8 flex flex-col items-center justify-center gap-3">
                <Button
                  variant="champagne"
                  size="lg"
                  onClick={onNext}
                  className="group min-w-[200px]"
                >
                  <span>{websiteConfig.datePlanner.continueLabel}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </div>
            </motion.div>
          ) : (
            <motion.form
              key="date-form"
              onSubmit={handleSubmit}
              noValidate
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.55 }}
              className="velvet-glass space-y-6 rounded-3xl p-6 sm:p-8"
            >
              {/* 1. Preferred Date */}
              <div>
                <label className="mb-2 block text-xs font-medium tracking-[0.16em] text-[#dfc496]/90 uppercase">
                  {websiteConfig.datePlanner.dateLabel}{" "}
                  <span className="text-[#d48ca0]">*</span>
                </label>
                <DatePickerField
                  value={selectedDate}
                  onChange={(val) => {
                    setSelectedDate(val);
                    setDateError(undefined);
                  }}
                  error={dateError}
                />
              </div>

              {/* 2. Choose a date vibe (NO long-drive option) */}
              <div>
                <label className="mb-2.5 block text-xs font-medium tracking-[0.16em] text-[#dfc496]/90 uppercase">
                  {websiteConfig.datePlanner.vibeLabel}{" "}
                  <span className="text-[#d48ca0]">*</span>
                </label>
                <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Date vibe">
                  {vibes.map((vibe) => {
                    const selected = activity === vibe.id;
                    return (
                      <button
                        key={vibe.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => {
                          setActivity(vibe.id);
                          setActivityError(undefined);
                        }}
                        className={cn(
                          "group flex cursor-pointer flex-col items-start rounded-2xl border p-4 text-left transition duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfc496]/65",
                          selected
                            ? "border-[#dfc496]/70 bg-[linear-gradient(155deg,rgba(223,196,150,0.16),rgba(212,140,160,0.12))] shadow-[0_10px_28px_rgba(223,196,150,0.12)]"
                            : "border-white/12 bg-[#140b23]/58 hover:border-[#dfc496]/35 hover:bg-[#1c1030]/65"
                        )}
                      >
                        <div className="flex w-full items-center justify-between">
                          <span className="text-xl" aria-hidden="true">
                            {vibe.emoji}
                          </span>
                          <span
                            className={cn(
                              "flex h-4 w-4 items-center justify-center rounded-full border transition",
                              selected
                                ? "border-[#dfc496] bg-[#dfc496] text-[#170d27]"
                                : "border-white/25"
                            )}
                          >
                            {selected && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                          </span>
                        </div>
                        <span className="mt-2.5 font-serif text-lg text-[#f7f2ec]">
                          {vibe.label}
                        </span>
                        <span className="mt-0.5 text-[11px] font-light leading-snug text-[#cbc0b8]/78">
                          {vibe.description}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {activityError && (
                  <p className="mt-2 text-xs text-[#f09bb0]" role="alert">
                    {activityError}
                  </p>
                )}
              </div>

              {/* 3. Favourite food (optional) */}
              <div>
                <label
                  htmlFor="favourite-food"
                  className="mb-2 block text-xs font-medium tracking-[0.16em] text-[#dfc496]/90 uppercase"
                >
                  {websiteConfig.datePlanner.foodLabel}{" "}
                  <span className="ml-1 font-normal lowercase tracking-normal text-[#b8a4d9]/70">
                    (optional)
                  </span>
                </label>
                <input
                  id="favourite-food"
                  type="text"
                  maxLength={160}
                  value={favouriteFood}
                  onChange={(e) => setFavouriteFood(e.target.value)}
                  placeholder={websiteConfig.datePlanner.foodPlaceholder}
                  className="min-h-12 w-full rounded-xl border border-white/15 bg-[#140b23]/70 px-4 py-3 text-sm text-[#f7f2ec] placeholder:text-[#9c8fa8] transition focus:border-[#dfc496]/55 focus:outline-none focus:ring-2 focus:ring-[#dfc496]/25"
                />
              </div>

              {/* 4. Special request or message (optional) */}
              <div>
                <label
                  htmlFor="date-message"
                  className="mb-2 block text-xs font-medium tracking-[0.16em] text-[#dfc496]/90 uppercase"
                >
                  {websiteConfig.datePlanner.messageLabel}{" "}
                  <span className="ml-1 font-normal lowercase tracking-normal text-[#b8a4d9]/70">
                    (optional)
                  </span>
                </label>
                <textarea
                  id="date-message"
                  rows={3}
                  maxLength={1500}
                  value={personalMessage}
                  onChange={(e) => setPersonalMessage(e.target.value)}
                  placeholder={websiteConfig.datePlanner.messagePlaceholder}
                  className="w-full resize-none rounded-xl border border-white/15 bg-[#140b23]/70 px-4 py-3 text-sm leading-relaxed text-[#f7f2ec] placeholder:text-[#9c8fa8] transition focus:border-[#dfc496]/55 focus:outline-none focus:ring-2 focus:ring-[#dfc496]/25"
                />
              </div>

              {/* Backend error banner */}
              {submitError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-[#e07a94]/45 bg-[#46182c]/65 px-4 py-3 text-xs leading-relaxed text-[#f8d7df]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#f09bb0]" />
                  <span>{submitError}</span>
                </div>
              )}

              {/* Submit */}
              <Button
                type="submit"
                variant="champagne"
                size="lg"
                fullWidth
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{websiteConfig.datePlanner.submittingLabel}</span>
                  </>
                ) : (
                  <>
                    <span>{websiteConfig.datePlanner.submitLabel}</span>
                    <Heart className="h-4 w-4 fill-[#1a1026]/20" />
                  </>
                )}
              </Button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
