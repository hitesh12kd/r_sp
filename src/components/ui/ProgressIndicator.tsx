"use client";

import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { websiteConfig } from "@/config/website";

interface ProgressIndicatorProps {
  currentStage: number; // 0..8
  totalStages: number;
  canGoBack: boolean;
  onBack: () => void;
  rightSlot?: React.ReactNode;
}

export function ProgressIndicator({
  currentStage,
  totalStages,
  canGoBack,
  onBack,
  rightSlot,
}: ProgressIndicatorProps) {
  const progressPct = ((currentStage + 1) / totalStages) * 100;
  const label = websiteConfig.stageLabels[currentStage] ?? "";

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40">
      {/* Ultra-thin champagne progress line */}
      <div className="h-[2px] w-full bg-white/[0.08]">
        <motion.div
          className="h-full bg-[linear-gradient(90deg,#b8a4d9_0%,#d48ca0_50%,#dfc496_100%)] shadow-[0_0_12px_rgba(223,196,150,0.45)]"
          initial={false}
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>

      {/* Subtle floating header chrome */}
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 pt-3.5 sm:px-6 sm:pt-4">
        <div className="pointer-events-auto flex min-w-[76px] items-center">
          {canGoBack ? (
            <button
              type="button"
              onClick={onBack}
              aria-label="Go to previous stage"
              className="group inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-white/12 bg-[#140b22]/55 px-3 py-1.5 text-xs tracking-[0.06em] text-[#e5dbd2]/85 backdrop-blur-md transition hover:border-[#dfc496]/40 hover:text-[#f7f2ec] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfc496]/60"
            >
              <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
              <span className="hidden sm:inline">Back</span>
            </button>
          ) : (
            <span className="inline-flex h-9 items-center text-[11px] font-light tracking-[0.22em] text-[#dfc496]/75 uppercase">
              {websiteConfig.year}
            </span>
          )}
        </div>

        {/* Center subtle step pills */}
        <div className="flex flex-col items-center gap-1.5">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {Array.from({ length: totalStages }).map((_, i) => {
              const active = i === currentStage;
              const visited = i < currentStage;
              return (
                <motion.span
                  key={i}
                  initial={false}
                  animate={{
                    width: active ? 18 : 5,
                    backgroundColor: active
                      ? "#dfc496"
                      : visited
                        ? "rgba(212, 140, 160, 0.72)"
                        : "rgba(247, 242, 236, 0.22)",
                  }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="h-[3px] rounded-full"
                />
              );
            })}
          </div>
          <p className="text-[10px] tracking-[0.22em] text-[#d8cec5]/70 uppercase">
            <span className="tabular-nums text-[#dfc496]/90">
              {String(currentStage + 1).padStart(2, "0")}
            </span>
            <span className="mx-1.5 opacity-45">/</span>
            <span className="tabular-nums opacity-70">
              {String(totalStages).padStart(2, "0")}
            </span>
            <span className="ml-2 hidden sm:inline">{label}</span>
          </p>
        </div>

        <div className="pointer-events-auto flex min-w-[76px] items-center justify-end">
          {rightSlot}
        </div>
      </div>
    </header>
  );
}
