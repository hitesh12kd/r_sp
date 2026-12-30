"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";
import { websiteConfig } from "@/config/website";

export interface MusicController {
  isPlaying: boolean;
  toggle: () => void;
  startIfMuted?: () => void;
}

/**
 * Gentle Web Audio API ambient felt-piano & warm pad synthesizer used
 * automatically when no custom MP3 is configured in src/config/website.ts.
 * Zero copyright issues, smooth gain fade-in and fade-out.
 */
class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timer: number | null = null;
  private step = 0;
  private playing = false;

  // Warm romantic chord progression: Fmaj7 → Dm7 → Bbmaj7 → C6add9 (Hz)
  private readonly chords: number[][] = [
    [174.61, 220.0, 261.63, 329.63, 440.0],
    [146.83, 220.0, 261.63, 349.23, 523.25],
    [116.54, 174.61, 220.0, 293.66, 392.0],
    [130.81, 196.0, 246.94, 293.66, 392.0],
  ];

  private ensureContext() {
    if (this.ctx) return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(920, this.ctx.currentTime);
    filter.Q.setValueAtTime(0.7, this.ctx.currentTime);

    this.masterGain.connect(filter);
    filter.connect(this.ctx.destination);
  }

  private playSoftNote(freq: number, startTime: number, duration: number, peak: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const oscHarmonic = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, startTime);
    oscHarmonic.type = "triangle";
    oscHarmonic.frequency.setValueAtTime(freq * 2, startTime);

    const harmGain = this.ctx.createGain();
    harmGain.gain.setValueAtTime(0.11, startTime);

    noteGain.gain.setValueAtTime(0.0001, startTime);
    noteGain.gain.exponentialRampToValueAtTime(peak, startTime + 0.18);
    noteGain.gain.exponentialRampToValueAtTime(peak * 0.45, startTime + duration * 0.45);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(noteGain);
    oscHarmonic.connect(harmGain);
    harmGain.connect(noteGain);
    noteGain.connect(this.masterGain);

    osc.start(startTime);
    oscHarmonic.start(startTime);
    osc.stop(startTime + duration + 0.1);
    oscHarmonic.stop(startTime + duration + 0.1);
  }

  private scheduleChord() {
    if (!this.ctx || !this.playing) return;
    const chord = this.chords[this.step % this.chords.length];
    const now = this.ctx.currentTime;

    // Warm root pad
    this.playSoftNote(chord[0], now, 5.4, 0.14);
    // Gentle staggered piano notes
    chord.slice(1).forEach((freq, idx) => {
      this.playSoftNote(freq, now + 0.45 + idx * 0.85, 3.8, 0.085);
    });

    this.step += 1;
  }

  async start(targetVolume: number) {
    this.ensureContext();
    if (!this.ctx || !this.masterGain) return;
    if (this.ctx.state === "suspended") {
      await this.ctx.resume();
    }
    this.playing = true;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(
      Math.max(0.0001, this.masterGain.gain.value),
      now
    );
    this.masterGain.gain.exponentialRampToValueAtTime(
      Math.max(0.05, Math.min(0.65, targetVolume)),
      now + 1.8
    );

    if (this.timer === null) {
      this.scheduleChord();
      this.timer = window.setInterval(() => this.scheduleChord(), 4800);
    }
  }

  stop() {
    this.playing = false;
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(
        Math.max(0.0001, this.masterGain.gain.value),
        now
      );
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
    }
  }

  dispose() {
    this.stop();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
    }
  }
}

export function MusicControl({
  isPlaying,
  onToggle,
}: {
  isPlaying: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isPlaying ? "Mute background music" : "Play background music"}
      aria-pressed={isPlaying}
      title={
        isPlaying
          ? `Pause ${websiteConfig.music.title}`
          : `Play ${websiteConfig.music.title}`
      }
      className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-full border border-white/14 bg-[#140b22]/55 px-3 py-1.5 text-xs tracking-[0.05em] text-[#e9dfd6] backdrop-blur-md transition hover:border-[#dfc496]/45 hover:text-[#f7f2ec] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfc496]/60"
    >
      {isPlaying ? (
        <>
          <span className="flex items-end gap-[2px]" aria-hidden="true">
            {[0, 1, 2].map((bar) => (
              <motion.span
                key={bar}
                className="w-[2px] rounded-full bg-[#dfc496]"
                animate={{ height: [4, 11, 5, 9, 4] }}
                transition={{
                  duration: 1.2 + bar * 0.25,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            ))}
          </span>
          <Volume2 className="h-3.5 w-3.5 text-[#dfc496]" />
        </>
      ) : (
        <VolumeX className="h-3.5 w-3.5 text-[#cbc0b8]" />
      )}
      <span className="hidden sm:inline">{isPlaying ? "Sound" : "Muted"}</span>
    </button>
  );
}

/**
 * Shared hook controlling either a user-supplied MP3 (with smooth fade)
 * or the built-in ambient Web Audio piano prelude. Never autoplays.
 */
export function useBackgroundMusic() {
  const [isPlaying, setIsPlaying] = React.useState(false);
  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const fadeRafRef = React.useRef<number | null>(null);
  const synthRef = React.useRef<AmbientAudioEngine | null>(null);
  const userMutedRef = React.useRef(false);
  const customSrc = websiteConfig.music.src;
  const targetVolume = websiteConfig.music.targetVolume;

  const cancelFade = React.useCallback(() => {
    if (fadeRafRef.current !== null) {
      cancelAnimationFrame(fadeRafRef.current);
      fadeRafRef.current = null;
    }
  }, []);

  const fadeAudio = React.useCallback(
    (audio: HTMLAudioElement, to: number, durationMs: number, pauseAtEnd = false) => {
      cancelFade();
      const from = audio.volume;
      const start = performance.now();

      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / durationMs);
        const eased = 1 - Math.pow(1 - t, 3);
        audio.volume = Math.max(0, Math.min(1, from + (to - from) * eased));
        if (t < 1) {
          fadeRafRef.current = requestAnimationFrame(tick);
        } else {
          fadeRafRef.current = null;
          if (pauseAtEnd) audio.pause();
        }
      };

      fadeRafRef.current = requestAnimationFrame(tick);
    },
    [cancelFade]
  );

  React.useEffect(() => {
    return () => {
      cancelFade();
      audioRef.current?.pause();
      synthRef.current?.dispose();
    };
  }, [cancelFade]);

  const ensureAudioElement = React.useCallback(() => {
    if (!customSrc) return null;
    if (!audioRef.current) {
      const el = new Audio(customSrc);
      el.loop = true;
      el.preload = "auto";
      el.volume = 0;
      audioRef.current = el;
    }
    return audioRef.current;
  }, [customSrc]);

  const start = React.useCallback(async () => {
    if (isPlaying || userMutedRef.current) return;

    if (customSrc) {
      const el = ensureAudioElement();
      if (!el) return;
      try {
        await el.play();
        setIsPlaying(true);
        fadeAudio(el, targetVolume, 1600, false);
      } catch (err) {
        console.warn(`[Music] Could not play "${customSrc}".`, err);
        setIsPlaying(false);
      }
      return;
    }

    if (!synthRef.current) {
      synthRef.current = new AmbientAudioEngine();
    }
    try {
      await synthRef.current.start(targetVolume);
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  }, [customSrc, ensureAudioElement, fadeAudio, isPlaying, targetVolume]);

  const toggle = React.useCallback(async () => {
    if (customSrc) {
      const el = ensureAudioElement();
      if (!el) return;

      if (isPlaying) {
        userMutedRef.current = true;
        setIsPlaying(false);
        fadeAudio(el, 0, 900, true);
      } else {
        userMutedRef.current = false;
        try {
          await el.play();
          setIsPlaying(true);
          fadeAudio(el, targetVolume, 1400, false);
        } catch (err) {
          console.warn(`[Music] Could not play "${customSrc}".`, err);
          setIsPlaying(false);
        }
      }
      return;
    }

    if (!synthRef.current) {
      synthRef.current = new AmbientAudioEngine();
    }

    if (isPlaying) {
      userMutedRef.current = true;
      synthRef.current.stop();
      setIsPlaying(false);
    } else {
      userMutedRef.current = false;
      try {
        await synthRef.current.start(targetVolume);
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }
  }, [customSrc, ensureAudioElement, fadeAudio, isPlaying, targetVolume]);

  return { isPlaying, toggle, start };
}
