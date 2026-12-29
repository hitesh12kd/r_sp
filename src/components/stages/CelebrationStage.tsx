"use client";

import { motion } from "framer-motion";
import { ArrowRight, CalendarHeart, Heart } from "lucide-react";
import { websiteConfig } from "@/config/website";
import { StageBackdrop } from "@/components/ui/StageBackdrop";
import { AmbientCanvas } from "@/components/ui/AmbientCanvas";
import { Button } from "@/components/ui/Button";
import { formatDateOnly, getActivityMeta } from "@/lib/utils";
import type { SavedDateSummary } from "@/components/stages/DatePlannerStage";

interface CelebrationStageProps {
  savedDate: SavedDateSummary | null;
  onNext: () => void;
}

export function CelebrationStage({ savedDate, onNext }: CelebrationStageProps) {
  const vibe = savedDate ? getActivityMeta(savedDate.activity) : null;

  return (
    <section className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-x-hidden px-5 py-24 sm:px-8">
      <StageBackdrop background={websiteConfig.backgrounds.celebration} />
      <AmbientCanvas mode="dust" intensity={1} />

      {/* Soft rising heart accents on arrival */}
      <div className="pointer-events-none fixed inset-0 z-[2] overflow-hidden" aria-hidden="true">
        {Array.from({ length: 8 }).map((_, i) => (
          <motion.span
            key={i}
            initial={{ opacity: 0, y: "92vh" }}
            animate={{
              opacity: [0, 0.55, 0],
              y: "10vh",
              x: (i % 2 === 0 ? 1 : -1) * 18,
            }}
            transition={{
              duration: 5.5 + (i % 3) * 1.1,
              delay: i * 0.45,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            style={{ left: `${14 + ((i * 11) % 72)}%` }}
            className="absolute"
          >
            <Heart className="h-3.5 w-3.5 fill-[#d48ca0]/65 text-[#dfc496]/50" />
          </motion.span>
        ))}
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-xl flex-col items-center text-center">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="mb-4 text-[11px] font-light tracking-[0.26em] text-[#dfc496]/85 uppercase"
        >
          {websiteConfig.celebration.eyebrow}
        </motion.p>

        <motion.h2
          initial={{ opacity: 0, scale: 0.94, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="font-[family-name:var(--font-script)] text-[clamp(3.2rem,10vw,4.8rem)] leading-none text-[#dfc496]"
        >
          {websiteConfig.celebration.heading}{" "}
          <Heart className="mb-2 inline-block h-8 w-8 fill-[#d48ca0] text-[#d48ca0]" />
        </motion.h2>

        <motion.h3
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.2 }}
          className="mt-2 font-serif text-[clamp(1.9rem,5vw,2.75rem)] font-light text-[#f7f2ec]"
        >
          {websiteConfig.celebration.subheading}
        </motion.h3>

        {/* Aesthetic keepsake Polaroid card summarizing her date choice */}
        <motion.div
          initial={{ opacity: 0, y: 20, rotate: -3 }}
          animate={{ opacity: 1, y: 0, rotate: -1.4 }}
          transition={{ duration: 0.9, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="polaroid-paper mt-8 w-full max-w-[290px] rounded-[4px] p-3 pb-12 text-[#2e1e2b] shadow-[0_30px_70px_rgba(4,2,10,0.72)]"
        >
          <div className="relative flex aspect-[4/3] w-full flex-col items-center justify-center overflow-hidden rounded-[2px] bg-[linear-gradient(155deg,#2f1936_0%,#1c1026_60%,#3b172c_100%)] p-5 text-center text-[#f7f2ec]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 rounded-[2px] border border-[#dfc496]/25"
            />
            <CalendarHeart className="mb-3 h-7 w-7 text-[#dfc496]/90 stroke-[1.5]" />
            {savedDate ? (
              <>
                <p className="font-serif text-lg leading-snug text-[#f7f2ec]">
                  {formatDateOnly(savedDate.selectedDate)}
                </p>
                <p className="mt-1.5 text-xs tracking-[0.14em] text-[#dfc496] uppercase">
                  {vibe?.emoji} {vibe?.label}
                </p>
                {savedDate.favouriteFood && (
                  <p className="mt-2 line-clamp-1 max-w-[200px] text-[11px] font-light text-[#ded3ca]/80">
                    with {savedDate.favouriteFood}
                  </p>
                )}
              </>
            ) : (
              <p className="font-serif text-lg italic text-[#f3e5cc]">
                Our first date of {websiteConfig.year}
              </p>
            )}
          </div>
          <p className="mt-3 font-[family-name:var(--font-script)] text-2xl leading-none text-[#412536]">
            {websiteConfig.celebration.polaroidCaption}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.6 }}
          className="mt-8 space-y-2 text-[15px] font-light leading-relaxed text-[#ece2d9]/92 sm:text-base"
        >
          {websiteConfig.celebration.paragraphs.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.85 }}
          className="mt-9"
        >
          <Button variant="glass" size="lg" onClick={onNext} className="group">
            <span>{websiteConfig.celebration.buttonLabel}</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Button>
        </motion.div>
      </div>
    </section>
  );
}
