"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { websiteConfig } from "@/config/website";
import { StageBackdrop } from "@/components/ui/StageBackdrop";
import { AmbientCanvas } from "@/components/ui/AmbientCanvas";
import { PhotoGallery } from "@/components/ui/PhotoGallery";
import { Button } from "@/components/ui/Button";

interface AboutHerStageProps {
  onNext: () => void;
}

export function AboutHerStage({ onNext }: AboutHerStageProps) {
  return (
    <section className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-x-hidden px-5 py-24 sm:px-8">
      <StageBackdrop background={websiteConfig.backgrounds.aboutHer} />
      <AmbientCanvas mode="dust" intensity={0.85} />

      <div className="relative z-10 mx-auto w-full max-w-4xl">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75 }}
          className="mb-10 text-center sm:mb-12"
        >
          <p className="mb-3 text-[11px] font-light tracking-[0.26em] text-[#dfc496]/80 uppercase">
            {websiteConfig.aboutHer.eyebrow}
          </p>
          <h2 className="font-serif text-[clamp(2.2rem,6vw,3.6rem)] font-light leading-tight text-[#f7f2ec]">
            {websiteConfig.aboutHer.heading}
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm font-light text-[#dcd2ca]/80 sm:text-[15px]">
            {websiteConfig.aboutHer.subtitle}
          </p>
        </motion.div>

        {/* Two-column editorial layout on desktop, clean vertical stack on mobile */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Polaroid photo showcase */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <PhotoGallery photos={websiteConfig.aboutHer.photos} />
          </motion.div>

          {/* Personalized compliments */}
          <div className="space-y-4 lg:col-span-6">
            {websiteConfig.aboutHer.compliments.map((compliment, idx) => (
              <motion.div
                key={compliment}
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  duration: 0.7,
                  delay: 0.25 + idx * 0.18,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group relative rounded-2xl border border-[#dfc496]/14 bg-[#190f2b]/52 px-5 py-4 backdrop-blur-md transition duration-300 hover:border-[#d48ca0]/35 hover:bg-[#211438]/60 sm:px-6 sm:py-5"
              >
                <div className="flex items-start gap-4">
                  <span className="mt-0.5 font-serif text-sm italic text-[#dfc496]/80 tabular-nums">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <p className="font-serif text-xl font-normal leading-snug text-[#f7f2ec]/95 sm:text-[22px]">
                    {compliment}
                  </p>
                </div>
              </motion.div>
            ))}

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 1.0 }}
              className="flex justify-center pt-5 lg:justify-start"
            >
              <Button variant="champagne" size="lg" onClick={onNext} className="group">
                <span>{websiteConfig.aboutHer.buttonLabel}</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Button>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
