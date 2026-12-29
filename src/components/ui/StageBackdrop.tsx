"use client";

import * as React from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import type { StageBackgroundConfig } from "@/config/website";
import { cn } from "@/lib/utils";

interface StageBackdropProps {
  background: StageBackgroundConfig;
  priority?: boolean;
  /** Soft fallback palette if a custom image path is temporarily unavailable */
  fallbackGradient?: string;
}

export function StageBackdrop({
  background,
  priority = false,
  fallbackGradient = "bg-[radial-gradient(ellipse_at_top,#2a1844_0%,#150c24_52%,#0c0716_100%)]",
}: StageBackdropProps) {
  const [hasError, setHasError] = React.useState(false);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Base fallback gradient */}
      <div className={cn("absolute inset-0", fallbackGradient)} />

      {/* Realistic photographic background with slow breathing Ken Burns motion */}
      {!hasError && (
        <motion.div
          className="absolute inset-0"
          initial={{ scale: 1.06, opacity: 0.7 }}
          animate={{ scale: 1.0, opacity: 1 }}
          transition={{ duration: 16, ease: "easeOut" }}
        >
          <Image
            src={background.src}
            alt={background.alt}
            fill
            priority={priority}
            sizes="100vw"
            quality={82}
            onError={() => setHasError(true)}
            className="object-cover"
            style={{ objectPosition: background.objectPosition ?? "center center" }}
          />
        </motion.div>
      )}

      {/* Stage-specific dark cinematic color wash */}
      <div className={cn("absolute inset-0", background.overlayClassName)} />

      {/* Subtle warm edge vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(9,5,16,0.68)_100%)]" />

      {/* Ultra-fine photographic film grain */}
      <div className="film-grain absolute inset-0 opacity-[0.045] mix-blend-soft-light" />
    </div>
  );
}
