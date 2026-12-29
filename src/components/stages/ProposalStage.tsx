"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Heart, Loader2, RotateCcw } from "lucide-react";
import { websiteConfig } from "@/config/website";
import { StageBackdrop } from "@/components/ui/StageBackdrop";
import { AmbientCanvas } from "@/components/ui/AmbientCanvas";
import { Button } from "@/components/ui/Button";
import { createSubmissionKey, formatTimestamp } from "@/lib/utils";

export type ProposalAnswer = "yes" | "need_time";

export interface SavedProposalSummary {
  id?: string;
  answer: ProposalAnswer;
  personalMessage: string;
  submittedAt: string;
}

interface ProposalStageProps {
  savedProposal: SavedProposalSummary | null;
  onSaved: (summary: SavedProposalSummary) => void;
}

export function ProposalStage({ savedProposal, onSaved }: ProposalStageProps) {
  const [personalMessage, setPersonalMessage] = React.useState(
    savedProposal?.personalMessage ?? ""
  );
  const [submissionKey, setSubmissionKey] = React.useState(() =>
    createSubmissionKey()
  );
  const [submittingAnswer, setSubmittingAnswer] =
    React.useState<ProposalAnswer | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [confirmed, setConfirmed] = React.useState<SavedProposalSummary | null>(
    savedProposal
  );
  const [revisiting, setRevisiting] = React.useState(false);

  const handleAnswer = async (answer: ProposalAnswer) => {
    if (submittingAnswer) return;
    setError(null);
    setSubmittingAnswer(answer);

    try {
      const response = await fetch("/api/responses/proposal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answer,
          personalMessage: personalMessage.trim(),
          submissionKey,
        }),
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok || !payload?.saved) {
        setError(
          payload?.error ??
            "We couldn't save your response right now. Please try again."
        );
        return;
      }

      const summary: SavedProposalSummary = {
        id: payload.record?.id,
        answer: (payload.record?.answer ?? answer) as ProposalAnswer,
        personalMessage:
          payload.record?.personalMessage ?? personalMessage.trim(),
        submittedAt: payload.record?.submittedAt ?? new Date().toISOString(),
      };

      setConfirmed(summary);
      setRevisiting(false);
      onSaved(summary);
    } catch {
      setError(
        "Unable to reach the server right now. Please check your connection and try again."
      );
    } finally {
      setSubmittingAnswer(null);
    }
  };

  const handleRevisit = () => {
    // Allow her to genuinely revisit and send an updated answer with a new key
    setSubmissionKey(createSubmissionKey());
    setPersonalMessage(confirmed?.personalMessage ?? "");
    setError(null);
    setRevisiting(true);
  };

  const showQuestion = !confirmed || revisiting;

  return (
    <section className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-x-hidden px-5 py-24 sm:px-8">
      <StageBackdrop background={websiteConfig.backgrounds.proposal} />
      <AmbientCanvas mode="heart" intensity={1.0} />

      {/* Minimalist floral corner accent SVG */}
      <svg
        viewBox="0 0 180 180"
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 left-0 z-[1] h-36 w-36 text-[#d48ca0]/14 sm:h-48 sm:w-48"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      >
        <path d="M-10 190 C28 135, 62 105, 118 68" />
        <path d="M32 142 C18 122, 26 102, 48 110 C48 126, 42 136, 32 142 Z" fill="currentColor" fillOpacity="0.12" />
        <path d="M62 114 C78 106, 94 114, 90 132 C74 130, 66 124, 62 114 Z" fill="currentColor" fillOpacity="0.1" />
        <path d="M88 88 C78 72, 86 58, 102 64 C100 76, 95 82, 88 88 Z" fill="currentColor" fillOpacity="0.12" />
      </svg>

      {/* Soft celebration rose glow when YES is confirmed */}
      <AnimatePresence>
        {confirmed?.answer === "yes" && !revisiting && (
          <div
            className="pointer-events-none fixed inset-0 z-[2] overflow-hidden"
            aria-hidden="true"
          >
            {Array.from({ length: 16 }).map((_, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: "94vh", scale: 0.6 }}
                animate={{
                  opacity: [0, 0.72, 0],
                  y: "8vh",
                  x: (i % 2 === 0 ? 1 : -1) * (16 + (i % 4) * 10),
                  scale: [0.6, 1.0, 0.7],
                }}
                transition={{
                  duration: 4.5 + (i % 4) * 0.7,
                  delay: i * 0.25,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
                style={{ left: `${8 + ((i * 61) % 84)}%` }}
                className="absolute"
              >
                <Heart className="h-3.5 w-3.5 fill-[#d48ca0]/75 text-[#dfc496]/70" />
              </motion.span>
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Top breathing space lets the glowing particle heart shine unobstructed */}
      <div className="relative z-10 mx-auto mt-28 flex w-full max-w-xl flex-col items-center text-center sm:mt-36">
        <AnimatePresence mode="wait">
          {showQuestion ? (
            <motion.div
              key="proposal-question"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="flex w-full flex-col items-center"
            >
              <p className="mb-3 text-[11px] font-light tracking-[0.28em] text-[#dfc496]/82 uppercase">
                {websiteConfig.proposal.eyebrow}
              </p>

              <p className="font-[family-name:var(--font-script)] text-4xl text-[#dfc496] sm:text-5xl">
                {websiteConfig.proposal.leadIn}
              </p>

              <h2 className="mt-2 font-[family-name:var(--font-display)] text-[clamp(2.3rem,7.2vw,4rem)] font-normal leading-[1.12] tracking-[-0.01em] text-[#f7f2ec] drop-shadow-[0_6px_30px_rgba(0,0,0,0.5)]">
                {websiteConfig.proposal.question}{" "}
                <Heart className="mb-1 inline-block h-7 w-7 fill-[#d48ca0] text-[#d48ca0] sm:h-9 sm:w-9" />
              </h2>

              <div className="my-7 h-px w-24 bg-[linear-gradient(90deg,transparent,rgba(223,196,150,0.72),transparent)]" />

              {/* Optional personal note */}
              <div className="w-full max-w-md text-left">
                <label
                  htmlFor="proposal-note"
                  className="mb-2 block text-center text-[11px] font-light tracking-[0.18em] text-[#d9ced6]/75 uppercase"
                >
                  A personal message{" "}
                  <span className="lowercase tracking-normal text-[#b8a4d9]/70">
                    (optional)
                  </span>
                </label>
                <textarea
                  id="proposal-note"
                  rows={3}
                  maxLength={2000}
                  value={personalMessage}
                  onChange={(e) => setPersonalMessage(e.target.value)}
                  placeholder={websiteConfig.proposal.messagePlaceholder}
                  className="w-full resize-none rounded-2xl border border-[#dfc496]/22 bg-[#160a22]/68 px-4 py-3 text-sm leading-relaxed text-[#f7f2ec] placeholder:text-[#a895a8] backdrop-blur-md transition focus:border-[#dfc496]/60 focus:outline-none focus:ring-2 focus:ring-[#dfc496]/25"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="mt-4 flex w-full max-w-md items-start gap-2.5 rounded-xl border border-[#e07a94]/45 bg-[#46182c]/70 px-4 py-3 text-left text-xs leading-relaxed text-[#f8d7df]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#f09bb0]" />
                  <span>{error}</span>
                </div>
              )}

              {/* Honest, unmanipulated pair of choices */}
              <div className="mt-7 flex w-full max-w-md flex-col gap-3 sm:flex-row">
                <Button
                  variant="champagne"
                  size="lg"
                  fullWidth
                  disabled={submittingAnswer !== null}
                  onClick={() => handleAnswer("yes")}
                >
                  {submittingAnswer === "yes" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>
                      {websiteConfig.proposal.yesLabel}{" "}
                      <Heart className="ml-1 inline-block h-4 w-4 fill-[#8e3350] text-[#8e3350]" />
                    </span>
                  )}
                </Button>

                <Button
                  variant="glass"
                  size="lg"
                  fullWidth
                  disabled={submittingAnswer !== null}
                  onClick={() => handleAnswer("need_time")}
                >
                  {submittingAnswer === "need_time" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>
                      {websiteConfig.proposal.needTimeLabel}{" "}
                      <Heart className="ml-1 inline-block h-4 w-4 text-[#d48ca0]" />
                    </span>
                  )}
                </Button>
              </div>
            </motion.div>
          ) : confirmed?.answer === "yes" ? (
            <motion.div
              key="proposal-yes"
              initial={{ opacity: 0, scale: 0.96, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="velvet-glass w-full rounded-3xl px-6 py-9 sm:px-10"
            >
              <p className="font-[family-name:var(--font-script)] text-4xl text-[#dfc496] sm:text-5xl">
                {websiteConfig.proposal.yesResponse.heading}
              </p>

              <div className="mt-5 space-y-3 font-serif text-lg leading-relaxed text-[#f2e8df]/94 sm:text-xl">
                {websiteConfig.proposal.yesResponse.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>

              {confirmed.personalMessage && (
                <div className="mt-6 rounded-2xl border border-[#dfc496]/20 bg-[#14081f]/60 p-4 text-left">
                  <p className="text-[10px] tracking-[0.2em] text-[#dfc496]/80 uppercase">
                    Your note
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-sm font-light text-[#f0e6de]">
                    {confirmed.personalMessage}
                  </p>
                </div>
              )}

              <p className="mt-7 font-serif text-base italic text-[#dfc496]/90">
                {websiteConfig.proposal.yesResponse.signaturePrefix}{" "}
                <span className="font-[family-name:var(--font-script)] text-2xl not-italic text-[#f7f2ec]">
                  {websiteConfig.senderName}
                </span>
              </p>

              <p className="mt-4 text-[11px] tracking-[0.08em] text-[#cbbdc8]/65">
                Saved {formatTimestamp(confirmed.submittedAt)}
              </p>

              <button
                type="button"
                onClick={handleRevisit}
                className="mt-5 inline-flex cursor-pointer items-center gap-1.5 text-xs tracking-[0.12em] text-[#d9c9d4]/75 uppercase underline decoration-white/25 underline-offset-4 hover:text-[#f7f2ec]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>{websiteConfig.proposal.revisitLabel}</span>
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="proposal-need-time"
              initial={{ opacity: 0, scale: 0.96, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="velvet-glass w-full rounded-3xl px-6 py-9 sm:px-10"
            >
              <p className="font-serif text-3xl font-light text-[#f7f2ec] sm:text-4xl">
                {websiteConfig.proposal.needTimeResponse.heading}{" "}
                <Heart className="mb-1 inline-block h-6 w-6 fill-[#d48ca0]/70 text-[#d48ca0]" />
              </p>

              <div className="mt-5 space-y-3 text-[15px] font-light leading-[1.8] text-[#eae0d8]/92 sm:text-base">
                {websiteConfig.proposal.needTimeResponse.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>

              {confirmed?.personalMessage && (
                <div className="mt-6 rounded-2xl border border-[#b8a4d9]/20 bg-[#14081f]/60 p-4 text-left">
                  <p className="text-[10px] tracking-[0.2em] text-[#b8a4d9]/85 uppercase">
                    Your note
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-sm font-light text-[#f0e6de]">
                    {confirmed.personalMessage}
                  </p>
                </div>
              )}

              <p className="mt-7 font-serif text-base italic text-[#b8a4d9]">
                {websiteConfig.proposal.needTimeResponse.signaturePrefix}{" "}
                <span className="font-[family-name:var(--font-script)] text-2xl not-italic text-[#f7f2ec]">
                  {websiteConfig.senderName}
                </span>
              </p>

              {confirmed && (
                <p className="mt-4 text-[11px] tracking-[0.08em] text-[#cbbdc8]/65">
                  Saved {formatTimestamp(confirmed.submittedAt)}
                </p>
              )}

              <div className="mt-6">
                <Button variant="glass" size="md" onClick={handleRevisit}>
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{websiteConfig.proposal.revisitLabel}</span>
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
