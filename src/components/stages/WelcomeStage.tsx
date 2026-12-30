"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Heart, Sparkles } from "lucide-react";
import { websiteConfig } from "@/config/website";
import { StageBackdrop } from "@/components/ui/StageBackdrop";
import { AmbientCanvas } from "@/components/ui/AmbientCanvas";
import { Button } from "@/components/ui/Button";

interface WelcomeStageProps {
  onNext: () => void;
  onSoundPrompt?: () => void;
  musicPlaying: boolean;
}

export function WelcomeStage({
  onNext,
  onSoundPrompt,
  musicPlaying,
}: WelcomeStageProps) {
  const [opening, setOpening] = React.useState(false);

  const handleOpen = () => {
    if (opening) return;
    onSoundPrompt?.();
    setOpening(true);
    window.setTimeout(() => {
      onNext();
    }, 950);
  };

  return (
    <section className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden px-5 py-24 sm:px-8">
      <StageBackdrop background={websiteConfig.backgrounds.welcome} priority />
      <AmbientCanvas mode="stars" intensity={1.1} />

      {/* Warm bedside glow accent at bottom-left */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-[-10%] left-[-8%] z-[1] h-[48vh] w-[48vh] rounded-full bg-[radial-gradient(circle,rgba(223,182,126,0.16)_0%,transparent_68%)] blur-2xl"
      />

      {/* Delicate heart pulse when opening the gift */}
      <AnimatePresence>
        {opening && (
          <motion.div
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: [0, 0.9, 0], scale: [0.6, 1.45, 2.2] }}
            transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center"
            aria-hidden="true"
          >
            <div className="relative flex items-center justify-center">
              <div className="h-36 w-36 rounded-full bg-[radial-gradient(circle,rgba(212,140,160,0.42),transparent_70%)] blur-xl" />
              <Heart className="absolute h-16 w-16 fill-[#d48ca0]/80 text-[#dfc496]" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: opening ? 0 : 1, y: opening ? -14 : 0 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 mx-auto flex w-full max-w-xl flex-col items-center text-center"
      >
        <motion.p
          initial={{ opacity: 0, letterSpacing: "0.34em" }}
          animate={{ opacity: 1, letterSpacing: "0.24em" }}
          transition={{ duration: 1.0, delay: 0.15 }}
          className="mb-5 inline-flex items-center gap-2 text-[11px] font-light text-[#dfc496]/85 uppercase"
        >
          <Sparkles className="h-3 w-3" />
          {websiteConfig.welcome.eyebrow}
          <Sparkles className="h-3 w-3" />
        </motion.p>

        <h1 className="font-serif text-[clamp(2.6rem,8vw,4.5rem)] font-light leading-[1.06] tracking-[-0.01em] text-[#f7f2ec] drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)]">
          {websiteConfig.welcome.heading}{" "}
          <Heart
            className="mb-1.5 inline-block h-7 w-7 fill-[#d48ca0] text-[#d48ca0] sm:h-9 sm:w-9"
            aria-label="heart"
          />
        </h1>

        <div className="my-7 h-px w-20 bg-[linear-gradient(90deg,transparent,rgba(223,196,150,0.75),transparent)]" />

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.35 }}
          className="font-[family-name:var(--font-script)] text-[clamp(2rem,5.5vw,2.8rem)] leading-snug text-[#dfc496]"
        >
          {websiteConfig.welcome.greetingPrefix} {websiteConfig.herName}...
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.55 }}
          className="mt-4 space-y-1.5 text-[15px] font-light leading-relaxed text-[#e6dcd3]/90 sm:text-base"
        >
          {websiteConfig.welcome.lines.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.78 }}
          className="mt-10 flex flex-col items-center gap-4"
        >
          <Button
            variant="champagne"
            size="lg"
            onClick={handleOpen}
            disabled={opening}
            className="group min-w-[230px]"
          >
            <span>{websiteConfig.welcome.buttonLabel}</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Button>

          {!musicPlaying && (
            <p className="text-[11px] tracking-[0.06em] text-[#cbc0b8]/65">
              Music fades in gently when you open — mute anytime above.
            </p>
          )}
        </motion.div>
      </motion.div>
    </section>
  );
}
