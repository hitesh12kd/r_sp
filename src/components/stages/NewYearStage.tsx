"use client";

import { motion } from "framer-motion";
import { ArrowRight, Heart } from "lucide-react";
import { websiteConfig } from "@/config/website";
import { StageBackdrop } from "@/components/ui/StageBackdrop";
import { AmbientCanvas } from "@/components/ui/AmbientCanvas";
import { Button } from "@/components/ui/Button";

interface NewYearStageProps {
  onNext: () => void;
}

export function NewYearStage({ onNext }: NewYearStageProps) {
  return (
    <section className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden px-5 py-24 sm:px-8">
      <StageBackdrop background={websiteConfig.backgrounds.newYear} />
      <AmbientCanvas mode="fireworks" intensity={1} />

      <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center text-center">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="mb-4 text-[11px] font-light tracking-[0.28em] text-[#dfc496]/85 uppercase"
        >
          {websiteConfig.newYear.eyebrow}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="block font-[family-name:var(--font-display)] text-[clamp(3.2rem,11vw,6.2rem)] font-normal leading-none tracking-[-0.02em] text-transparent bg-[linear-gradient(180deg,#f9efe0_0%,#dfc496_60%,#b9935f_100%)] bg-clip-text drop-shadow-[0_10px_30px_rgba(223,196,150,0.18)]">
            {websiteConfig.year}
          </span>
          <h2 className="mt-3 font-serif text-[clamp(2rem,5.5vw,3.3rem)] font-light leading-tight text-[#f7f2ec]">
            Happy New Year {websiteConfig.year}{" "}
            <Heart className="mb-1 inline-block h-6 w-6 fill-[#d48ca0] text-[#d48ca0] sm:h-7 sm:w-7" />
          </h2>
        </motion.div>

        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.85, delay: 0.45 }}
          className="my-7 h-px w-28 bg-[linear-gradient(90deg,transparent,rgba(223,196,150,0.75),transparent)]"
        />

        <div className="max-w-lg space-y-5 text-[15px] font-light leading-[1.85] text-[#ede3da]/92 sm:text-[17px]">
          {websiteConfig.newYear.paragraphs.map((text, idx) => (
            <motion.p
              key={text}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 + idx * 0.28 }}
              className={idx === 1 ? "font-serif text-xl italic text-[#f3dfbe] sm:text-2xl" : ""}
            >
              {text}
            </motion.p>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.15 }}
          className="mt-11"
        >
          <Button variant="glass" size="lg" onClick={onNext} className="group">
            <span>{websiteConfig.newYear.buttonLabel}</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Button>
        </motion.div>
      </div>
    </section>
  );
}
