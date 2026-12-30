"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Camera, X } from "lucide-react";
import type { HerPhotoConfig } from "@/config/website";
import { cn } from "@/lib/utils";

interface PhotoGalleryProps {
  photos: HerPhotoConfig[];
  onIndexChange?: (index: number) => void;
}

function PlaceholderFrame({ photo }: { photo: HerPhotoConfig }) {
  return (
    <div className="relative flex aspect-[4/5] w-full flex-col items-center justify-center overflow-hidden bg-[linear-gradient(155deg,#2a1b3d_0%,#1c122a_52%,#2e1b30_100%)] p-6 text-center">
      {/* Subtle botanical corner linework — NO human faces or AI portraits */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 rounded-[2px] border border-[#dfc496]/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(212,140,160,0.18),transparent_55%),radial-gradient(circle_at_75%_80%,rgba(223,196,150,0.14),transparent_52%)]"
      />
      <div className="film-grain pointer-events-none absolute inset-0 opacity-[0.07]" />

      <div className="relative z-10 flex flex-col items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#dfc496]/35 bg-[#120a1f]/45 text-[#dfc496]/90">
          <Camera className="h-5 w-5 stroke-[1.5]" />
        </div>
        <p className="font-serif text-lg italic text-[#f7f2ec]/90">
          {photo.dateLabel}
        </p>
        <p className="max-w-[200px] text-[11px] leading-relaxed tracking-[0.04em] text-[#d6cac2]/75">
          Add her real photo in{" "}
          <span className="font-mono text-[#dfc496]/90">public/images/her/</span>{" "}
          and link it in config
        </p>
      </div>
    </div>
  );
}

export function PolaroidCard({
  photo,
  className,
  onClick,
}: {
  photo: HerPhotoConfig;
  className?: string;
  onClick?: () => void;
}) {
  const [imgError, setImgError] = React.useState(false);

  return (
    <div
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      style={{ transform: `rotate(${photo.rotation}deg)` }}
      className={cn(
        "polaroid-paper relative mx-auto w-full max-w-[290px] sm:max-w-[320px] rounded-[4px] p-3 pb-14 shadow-[0_28px_65px_rgba(6,3,14,0.68),0_2px_10px_rgba(0,0,0,0.28)] transition-transform duration-500",
        onClick && "cursor-pointer hover:scale-[1.02]",
        className
      )}
    >
      {/* Subtle translucent archival tape */}
      <div
        aria-hidden="true"
        className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 rotate-[-1.5deg] rounded-[1px] bg-[#efe5d5]/55 shadow-sm backdrop-blur-[2px]"
      />

      {/* Image viewport */}
      <div className="relative overflow-hidden rounded-[2px] bg-[#1c122a] ring-1 ring-black/10">
        {photo.src && !imgError ? (
          <div className="relative aspect-[4/5] w-full">
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="(max-width: 640px) 85vw, 320px"
              onError={() => setImgError(true)}
              className="object-cover"
              style={{ objectPosition: photo.objectPosition ?? "center center" }}
            />
          </div>
        ) : (
          <PlaceholderFrame photo={photo} />
        )}
      </div>

      {/* Handwritten Polaroid caption */}
      <div className="absolute inset-x-3 bottom-3 flex items-baseline justify-between gap-2 px-1">
        <span className="font-[family-name:var(--font-script)] text-2xl leading-none text-[#2c1d30]">
          {photo.caption}
        </span>
        <span className="text-[10px] font-medium tracking-[0.16em] text-[#7a6875] uppercase">
          {photo.dateLabel}
        </span>
      </div>
    </div>
  );
}

export function PhotoGallery({ photos, onIndexChange }: PhotoGalleryProps) {
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [lightboxOpen, setLightboxOpen] = React.useState(false);

  const selectIndex = (next: number) => {
    const wrapped = (next + photos.length) % photos.length;
    setActiveIndex(wrapped);
    onIndexChange?.(wrapped);
  };

  const activePhoto = photos[activeIndex];
  if (!activePhoto) return null;

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Main featured Polaroid */}
      <div className="relative w-full max-w-[360px] px-4 pt-3">
        <AnimatePresence mode="wait">
          <motion.div
            key={activePhoto.id}
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -14, scale: 0.97 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <PolaroidCard
              photo={activePhoto}
              onClick={activePhoto.src ? () => setLightboxOpen(true) : undefined}
            />
          </motion.div>
        </AnimatePresence>

        {/* Left / Right gallery arrows */}
        {photos.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => selectIndex(activeIndex - 1)}
              aria-label="Previous photograph"
              className="absolute left-0 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/16 bg-[#170d27]/75 text-[#f7f2ec]/85 backdrop-blur-md transition hover:border-[#dfc496]/50 hover:text-[#f7f2ec] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfc496]/60"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => selectIndex(activeIndex + 1)}
              aria-label="Next photograph"
              className="absolute right-0 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/16 bg-[#170d27]/75 text-[#f7f2ec]/85 backdrop-blur-md transition hover:border-[#dfc496]/50 hover:text-[#f7f2ec] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfc496]/60"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      {/* Subtle photo selector dots */}
      {photos.length > 1 && (
        <div className="flex items-center gap-2.5" role="tablist" aria-label="Photographs">
          {photos.map((photo, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={photo.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`View ${photo.caption}`}
                onClick={() => selectIndex(idx)}
                className={cn(
                  "h-2 cursor-pointer rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfc496]/60",
                  active
                    ? "w-7 bg-[#dfc496]"
                    : "w-2 bg-white/25 hover:bg-white/45"
                )}
              />
            );
          })}
        </div>
      )}

      {/* Optional lightbox for full photo inspection */}
      <AnimatePresence>
        {lightboxOpen && activePhoto.src && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close photograph"
              className="absolute right-4 top-4 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative h-[78vh] w-full max-w-2xl overflow-hidden rounded-xl"
            >
              <Image
                src={activePhoto.src}
                alt={activePhoto.alt}
                fill
                className="object-contain"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
