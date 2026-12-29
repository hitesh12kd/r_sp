"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Heart } from "lucide-react";
import { websiteConfig } from "@/config/website";
import { StageBackdrop } from "@/components/ui/StageBackdrop";
import { AmbientCanvas } from "@/components/ui/AmbientCanvas";
import { Button } from "@/components/ui/Button";

interface LetterStageProps {
  onNext: () => void;
}

export function LetterStage({ onNext }: LetterStageProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [revealedCount, setRevealedCount] = React.useState(0);
  const totalLines = websiteConfig.letter.paragraphs.length + 1; // paragraphs + closing

  React.useEffect(() => {
    if (!isOpen) return;
    if (revealedCount >= totalLines) return;
    const timer = window.setTimeout(
      () => {
        setRevealedCount((c) => Math.min(totalLines, c + 1));
      },
      revealedCount === 0 ? 550 : 1200
    );
    return () => window.clearTimeout(timer);
  }, [isOpen, revealedCount, totalLines]);

  const allRevealed = revealedCount >= totalLines;

  return (
    <section className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-x-hidden px-5 py-24 sm:px-8">
      <StageBackdrop background={websiteConfig.backgrounds.letter} />
      <AmbientCanvas mode="dust" intensity={0.75} />

      {/* Warm candlelight ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-1/2 top-1/2 z-[1] h-[55vh] w-[55vh] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(235,176,112,0.12)_0%,transparent_66%)] blur-2xl"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-xl flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="mb-9 text-center"
        >
          <p className="mb-3 text-[11px] font-light tracking-[0.26em] text-[#dfc496]/80 uppercase">
            {websiteConfig.letter.eyebrow}
          </p>
          <h2 className="font-serif text-[clamp(2.2rem,6vw,3.4rem)] font-light leading-tight text-[#f7f2ec]">
            {websiteConfig.letter.heading}{" "}
            <Heart className="mb-1 inline-block h-6 w-6 fill-[#d48ca0] text-[#d48ca0]" />
          </h2>
        </motion.div>

        <AnimatePresence mode="wait">
          {!isOpen ? (
            /* Tactile Wax-Sealed Envelope */
            <motion.button
              key="envelope"
              type="button"
              onClick={() => setIsOpen(true)}
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -18, scale: 0.94 }}
              whileHover={{ y: -4, scale: 1.015 }}
              whileTap={{ scale: 0.985 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              aria-label="Open your letter"
              className="group relative flex aspect-[16/10] w-full max-w-[390px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-[6px] border border-[#d6c2a8]/45 bg-[linear-gradient(155deg,#e7dac7_0%,#d6c4ab_100%)] shadow-[0_32px_75px_rgba(4,2,10,0.72),inset_0_1px_0_rgba(255,250,242,0.7)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfc496]"
            >
              {/* Subtle envelope paper weave */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-30 mix-blend-multiply bg-[repeating-linear-gradient(0deg,rgba(120,90,65,0.06)_0px,rgba(120,90,65,0.06)_1px,transparent_1px,transparent_4px)]"
              />

              {/* Envelope top triangular flap */}
              <svg
                viewBox="0 0 400 250"
                className="pointer-events-none absolute inset-0 h-full w-full"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                {/* Side & bottom subtle creases */}
                <path
                  d="M0 0 L200 135 L400 0"
                  fill="rgba(165, 138, 108, 0.22)"
                  stroke="rgba(125, 96, 68, 0.28)"
                  strokeWidth="1.2"
                />
                <path
                  d="M0 250 L145 140 M400 250 L255 140"
                  fill="none"
                  stroke="rgba(125, 96, 68, 0.2)"
                  strokeWidth="1"
                />
              </svg>

              {/* Delicate wax seal */}
              <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full border border-[#a9586b]/50 bg-[radial-gradient(circle_at_35%_30%,#a83f5b_0%,#6e2139_72%,#4e1427_100%)] shadow-[0_8px_22px_rgba(62,14,30,0.55),inset_0_2px_4px_rgba(255,210,220,0.28)] transition-transform duration-500 group-hover:scale-105">
                <Heart className="h-6 w-6 fill-[#f4d8c8]/85 text-[#f4d8c8]/90" />
              </div>

              <p className="relative z-10 mt-6 font-[family-name:var(--font-script)] text-2xl text-[#4a342c]">
                For {websiteConfig.herName}
              </p>

              <p className="relative z-10 mt-1 text-[10px] font-medium tracking-[0.22em] text-[#7a5d4f] uppercase">
                {websiteConfig.letter.envelopeHint}
              </p>
            </motion.button>
          ) : (
            /* Unfolded Textured Cotton-Paper Letter */
            <motion.article
              key="letter-paper"
              initial={{ opacity: 0, y: 36, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="linen-paper relative w-full rounded-[6px] border border-[#cbb79d]/60 px-6 py-9 text-[#2c1d21] shadow-[0_32px_85px_rgba(4,2,10,0.75)] sm:px-11 sm:py-12"
            >
              {/* Subtle floral botanical sprig SVG accent */}
              <svg
                viewBox="0 0 80 80"
                aria-hidden="true"
                className="pointer-events-none absolute right-4 top-4 h-12 w-12 text-[#9d6777]/35"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
              >
                <path d="M12 68 C26 50, 44 34, 66 14" />
                <path d="M36 44 C30 34, 34 26, 44 28 C44 36, 42 41, 36 44 Z" fill="currentColor" fillOpacity="0.16" />
                <path d="M48 32 C56 30, 62 34, 60 42 C53 40, 49 37, 48 32 Z" fill="currentColor" fillOpacity="0.14" />
                <circle cx="66" cy="14" r="3" fill="currentColor" fillOpacity="0.28" />
              </svg>

              <p className="font-[family-name:var(--font-script)] text-[2rem] leading-tight text-[#5a293a] sm:text-[2.3rem]">
                {websiteConfig.letter.salutation} {websiteConfig.herName},
              </p>

              <div className="mt-6 space-y-4 font-serif text-[19px] leading-[1.7] text-[#352429] sm:text-[21px]">
                {websiteConfig.letter.paragraphs.map((line, idx) => (
                  <motion.p
                    key={line}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{
                      opacity: revealedCount > idx ? 1 : 0,
                      y: revealedCount > idx ? 0 : 10,
                    }}
                    transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {line}
                  </motion.p>
                ))}
              </div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{
                  opacity: revealedCount > websiteConfig.letter.paragraphs.length ? 1 : 0,
                  y: revealedCount > websiteConfig.letter.paragraphs.length ? 0 : 10,
                }}
                transition={{ duration: 0.75 }}
                className="mt-9 pt-4"
              >
                <p className="font-serif text-lg italic text-[#5e4249]">
                  {websiteConfig.letter.closing}
                </p>
                <p className="mt-1 font-[family-name:var(--font-script)] text-3xl text-[#5a293a]">
                  {websiteConfig.senderName}{" "}
                  <Heart className="mb-1 inline-block h-4 w-4 fill-[#a64a64] text-[#a64a64]" />
                </p>
              </motion.div>

              {!allRevealed && (
                <button
                  type="button"
                  onClick={() => setRevealedCount(totalLines)}
                  className="mt-6 cursor-pointer text-[11px] font-medium tracking-[0.16em] text-[#7c5c64] uppercase underline decoration-[#7c5c64]/40 underline-offset-4 hover:text-[#4e2432]"
                >
                  Reveal full letter
                </button>
              )}
            </motion.article>
          )}
        </AnimatePresence>

        {isOpen && allRevealed && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.25 }}
            className="mt-9 flex flex-col items-center gap-3"
          >
            <Button variant="champagne" size="lg" onClick={onNext} className="group">
              <span>{websiteConfig.letter.buttonLabel}</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Button>
          </motion.div>
        )}
      </div>
    </section>
  );
}
