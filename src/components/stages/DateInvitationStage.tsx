"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Heart, RotateCcw } from "lucide-react";
import { websiteConfig } from "@/config/website";
import { StageBackdrop } from "@/components/ui/StageBackdrop";
import { AmbientCanvas } from "@/components/ui/AmbientCanvas";
import { Button } from "@/components/ui/Button";

export type InvitationChoice = "yes" | "obviously_yes" | "tell_me_more";

interface DateInvitationStageProps {
  selectedChoice: InvitationChoice | null;
  onSelectChoice: (choice: InvitationChoice) => void;
  onProceedToPlanner: () => void;
}

export function DateInvitationStage({
  selectedChoice,
  onSelectChoice,
  onProceedToPlanner,
}: DateInvitationStageProps) {
  const [view, setView] = React.useState<InvitationChoice | null>(selectedChoice);
  const [burstHearts, setBurstHearts] = React.useState(0);

  const choose = (choice: InvitationChoice) => {
    setView(choice);
    onSelectChoice(choice);
    if (choice === "yes" || choice === "obviously_yes") {
      setBurstHearts((n) => n + 1);
    }
  };

  const options = websiteConfig.dateInvitation.options;

  return (
    <section className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-x-hidden px-5 py-24 sm:px-8">
      <StageBackdrop background={websiteConfig.backgrounds.dateInvitation} />
      <AmbientCanvas mode="dust" intensity={0.9} />

      {/* Subtle floating hearts celebration on YES / Obviously YES */}
      <AnimatePresence>
        {burstHearts > 0 && (
          <div
            key={burstHearts}
            className="pointer-events-none fixed inset-0 z-20 overflow-hidden"
            aria-hidden="true"
          >
            {Array.from({ length: 14 }).map((_, i) => {
              const left = 10 + ((i * 73) % 80);
              const delay = (i % 5) * 0.11;
              return (
                <motion.span
                  key={i}
                  initial={{ opacity: 0, y: "88vh", scale: 0.6 }}
                  animate={{
                    opacity: [0, 0.85, 0],
                    y: "14vh",
                    x: (i % 2 === 0 ? 1 : -1) * (12 + (i % 4) * 10),
                    scale: [0.6, 1.05, 0.75],
                  }}
                  transition={{
                    duration: 2.8 + (i % 3) * 0.45,
                    delay,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{ left: `${left}%` }}
                  className="absolute"
                >
                  <Heart className="h-4 w-4 fill-[#d48ca0]/75 text-[#dfc496]/60 sm:h-5 sm:w-5" />
                </motion.span>
              );
            })}
          </div>
        )}
      </AnimatePresence>

      <div className="relative z-10 mx-auto flex w-full max-w-xl flex-col items-center text-center">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
          className="mb-4 text-[11px] font-light tracking-[0.26em] text-[#dfc496]/80 uppercase"
        >
          {websiteConfig.dateInvitation.eyebrow}
        </motion.p>

        <motion.h2
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.12 }}
          className="font-serif text-2xl font-light italic text-[#e5d8d0]/90 sm:text-3xl"
        >
          {websiteConfig.dateInvitation.heading}
        </motion.h2>

        <motion.h3
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.25 }}
          className="mt-3 font-serif text-[clamp(2.2rem,6.5vw,3.6rem)] font-normal leading-[1.12] text-[#f7f2ec]"
        >
          {websiteConfig.dateInvitation.question}{" "}
          <Heart className="mb-1 inline-block h-7 w-7 fill-[#d48ca0] text-[#d48ca0]" />
        </motion.h3>

        <div className="my-8 h-px w-20 bg-[linear-gradient(90deg,transparent,rgba(223,196,150,0.65),transparent)]" />

        <AnimatePresence mode="wait">
          {view === null && (
            <motion.div
              key="choices"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.45 }}
              className="flex w-full max-w-sm flex-col gap-3.5"
            >
              <Button
                variant="champagne"
                size="lg"
                fullWidth
                onClick={() => choose("yes")}
              >
                <span>
                  {options.yes.label} {options.yes.emoji}
                </span>
              </Button>

              <Button
                variant="rose"
                size="lg"
                fullWidth
                onClick={() => choose("obviously_yes")}
              >
                <span>
                  {options.obviouslyYes.label} {options.obviouslyYes.emoji}
                </span>
              </Button>

              <Button
                variant="glass"
                size="lg"
                fullWidth
                onClick={() => choose("tell_me_more")}
              >
                <span>
                  {options.tellMeMore.label} {options.tellMeMore.emoji}
                </span>
              </Button>
            </motion.div>
          )}

          {view === "yes" && (
            <motion.div
              key="res-yes"
              initial={{ opacity: 0, scale: 0.96, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55 }}
              className="velvet-glass w-full rounded-3xl px-6 py-8 sm:px-9"
            >
              <p className="font-[family-name:var(--font-script)] text-3xl text-[#dfc496] sm:text-4xl">
                {options.yes.responseTitle}
              </p>
              <p className="mt-3 text-[15px] font-light leading-relaxed text-[#ece3da]/90">
                {options.yes.responseBody}
              </p>
              <div className="mt-7 flex flex-col items-center gap-3">
                <Button
                  variant="champagne"
                  size="lg"
                  onClick={onProceedToPlanner}
                  className="group"
                >
                  <span>{websiteConfig.dateInvitation.continueToPlannerLabel}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </div>
            </motion.div>
          )}

          {view === "obviously_yes" && (
            <motion.div
              key="res-obviously"
              initial={{ opacity: 0, scale: 0.96, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55 }}
              className="velvet-glass w-full rounded-3xl px-6 py-8 sm:px-9"
            >
              <p className="font-serif text-2xl italic text-[#f3dfbe] sm:text-[26px]">
                {options.obviouslyYes.responseTitle}{" "}
                <Heart className="mb-1 inline-block h-5 w-5 fill-[#d48ca0] text-[#d48ca0]" />
              </p>
              <p className="mt-3 text-[15px] font-light leading-relaxed text-[#ece3da]/90">
                {options.obviouslyYes.responseBody}
              </p>
              <div className="mt-7 flex flex-col items-center gap-3">
                <Button
                  variant="champagne"
                  size="lg"
                  onClick={onProceedToPlanner}
                  className="group"
                >
                  <span>{websiteConfig.dateInvitation.continueToPlannerLabel}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </div>
            </motion.div>
          )}

          {view === "tell_me_more" && (
            <motion.div
              key="res-more"
              initial={{ opacity: 0, scale: 0.96, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55 }}
              className="velvet-glass w-full rounded-3xl px-6 py-8 sm:px-9"
            >
              <p className="font-serif text-2xl italic text-[#d9c8ef]">
                {options.tellMeMore.responseTitle}
              </p>
              <p className="mt-3 text-[15px] font-light leading-[1.75] text-[#ece3da]/90">
                {options.tellMeMore.responseBody}
              </p>
              <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button
                  variant="glass"
                  size="md"
                  onClick={() => setView(null)}
                  className="w-full sm:w-auto"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Back to question</span>
                </Button>
                <Button
                  variant="rose"
                  size="md"
                  onClick={onProceedToPlanner}
                  className="group w-full sm:w-auto"
                >
                  <span>Peek at the date ideas</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
