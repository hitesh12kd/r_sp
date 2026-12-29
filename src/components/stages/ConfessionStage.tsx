"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { ArrowRight, Heart } from "lucide-react";
import { websiteConfig } from "@/config/website";
import { StageBackdrop } from "@/components/ui/StageBackdrop";
import { AmbientCanvas } from "@/components/ui/AmbientCanvas";
import { Button } from "@/components/ui/Button";

interface ConfessionStageProps {
  onNext: () => void;
}

export function ConfessionStage({ onNext }: ConfessionStageProps) {
  const lines = websiteConfig.confession.lines;
  const [visibleCount, setVisibleCount] = React.useState(1);

  React.useEffect(() => {
    if (visibleCount >= lines.length) return;
    const timer = window.setTimeout(() => {
      setVisibleCount((c) => Math.min(lines.length, c + 1));
    }, 1850);
    return () => window.clearTimeout(timer);
  }, [lines.length, visibleCount]);

  const done = visibleCount >= lines.length;

  return (
    <section className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-x-hidden px-5 py-24 sm:px-8">
      <StageBackdrop background={websiteConfig.backgrounds.confession} />
      <AmbientCanvas mode="stars" intensity={1.15} />

      <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center text-center">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-5 text-[11px] font-light tracking-[0.28em] text-[#b8a4d9]/85 uppercase"
        >
          {websiteConfig.confession.eyebrow}
        </motion.p>

        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.15 }}
          className="font-serif text-[clamp(2rem,6vw,3.3rem)] font-light leading-[1.2] text-[#f7f2ec]"
        >
          <span className="block">{websiteConfig.confession.headingLine1}</span>
          <span className="mt-1 block italic text-[#e5d2c5]">
            {websiteConfig.confession.headingLine2}
          </span>
        </motion.h2>

        <div className="my-8 h-px w-24 bg-[linear-gradient(90deg,transparent,rgba(184,164,217,0.7),transparent)]" />

        <div className="min-h-[210px] w-full max-w-xl space-y-5 sm:min-h-[220px]">
          {lines.map((sentence, idx) => {
            const shown = idx < visibleCount;
            const isLast = idx === lines.length - 1;
            return (
              <motion.p
                key={sentence}
                initial={{ opacity: 0, y: 14 }}
                animate={{
                  opacity: shown ? 1 : 0,
                  y: shown ? 0 : 14,
                }}
                transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                className={
                  isLast
                    ? "font-serif text-[1.35rem] italic leading-relaxed text-[#f3dfbe] sm:text-[1.6rem]"
                    : "font-serif text-[1.2rem] font-light leading-relaxed text-[#efe6de]/92 sm:text-[1.42rem]"
                }
              >
                {sentence}
              </motion.p>
            );
          })}
        </div>

        <div className="mt-10 flex min-h-[56px] flex-col items-center justify-center gap-3">
          {done ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.35 }}
            >
              <Button variant="rose" size="lg" onClick={onNext} className="group">
                <span>
                  {websiteConfig.confession.buttonLabel}{" "}
                  <Heart className="ml-1 inline-block h-4 w-4 fill-[#f7f2ec]/80 text-[#f7f2ec]" />
                </span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </motion.div>
          ) : (
            <button
              type="button"
              onClick={() => setVisibleCount(lines.length)}
              className="cursor-pointer text-[11px] tracking-[0.18em] text-[#cbc0b8]/70 uppercase underline decoration-white/25 underline-offset-4 transition hover:text-[#f7f2ec]"
            >
              Read the rest
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
