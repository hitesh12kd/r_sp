"use client";

import * as React from "react";

export type AmbientMode = "stars" | "fireworks" | "dust" | "heart";

interface AmbientCanvasProps {
  mode: AmbientMode;
  intensity?: number;
}

interface DustParticle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
  speed: number;
  color: string;
}

interface FireworkSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface HeartMote {
  t: number;
  offsetR: number;
  size: number;
  phase: number;
  speed: number;
  driftX: number;
  driftY: number;
  color: string;
}

const PALETTE = [
  "rgba(223, 196, 150,", // champagne gold
  "rgba(212, 140, 160,", // muted rose
  "rgba(247, 242, 236,", // ivory
  "rgba(184, 164, 217,", // soft lavender
];

export function AmbientCanvas({ mode, intensity = 1 }: AmbientCanvasProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const starCount = Math.round(
      (mode === "stars" ? 72 : mode === "fireworks" ? 42 : 28) * intensity
    );
    const dust: DustParticle[] = Array.from({ length: starCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: mode === "stars" ? 0.6 + Math.random() * 1.4 : 0.8 + Math.random() * 1.9,
      vx: mode === "stars" ? (Math.random() - 0.5) * 0.04 : (Math.random() - 0.5) * 0.14,
      vy: mode === "stars" ? -0.02 - Math.random() * 0.04 : -0.08 - Math.random() * 0.18,
      alpha: 0.25 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      speed: 0.008 + Math.random() * 0.018,
      color: PALETTE[i % PALETTE.length],
    }));

    // Restrained fireworks sparks (Stage 2)
    const sparks: FireworkSpark[] = [];
    let lastBurst = 0;

    const spawnFireworkBurst = () => {
      const cx = width * (0.18 + Math.random() * 0.64);
      const cy = height * (0.14 + Math.random() * 0.30);
      const count = 28 + Math.floor(Math.random() * 14);
      const burstColor =
        Math.random() > 0.35
          ? "rgba(223, 196, 150," // warm champagne
          : "rgba(218, 158, 174,"; // muted rose
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
        const speed = 0.55 + Math.random() * 1.55;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 88 + Math.random() * 48,
          color: burstColor,
          size: 0.9 + Math.random() * 1.4,
        });
      }
    };

    // Subtle glowing particle heart (Stage 9)
    const heartCount = width < 640 ? 110 : 155;
    const heartMotes: HeartMote[] = Array.from({ length: heartCount }, (_, i) => ({
      t: (Math.PI * 2 * i) / heartCount + (Math.random() - 0.5) * 0.08,
      offsetR: (Math.random() - 0.5) * 1.0,
      size: 0.9 + Math.random() * 2.1,
      phase: Math.random() * Math.PI * 2,
      speed: 0.012 + Math.random() * 0.016,
      driftX: (Math.random() - 0.5) * 6,
      driftY: (Math.random() - 0.5) * 6,
      color: i % 3 === 0 ? "rgba(223, 196, 150," : "rgba(218, 148, 168,",
    }));

    let rafId = 0;
    let time = 0;

    if (mode === "fireworks" && !reducedMotion) {
      spawnFireworkBurst();
    }

    const render = (now: number) => {
      time += 1;
      ctx.clearRect(0, 0, width, height);

      // Base ambient stars / dust motes
      for (const p of dust) {
        if (!reducedMotion) {
          p.x += p.vx;
          p.y += p.vy;
          p.phase += p.speed;
          if (p.y < -8) {
            p.y = height + 8;
            p.x = Math.random() * width;
          }
          if (p.x < -8) p.x = width + 8;
          if (p.x > width + 8) p.x = -8;
        }
        const twinkle = 0.55 + 0.45 * Math.sin(p.phase);
        const a = Math.max(0.05, p.alpha * twinkle);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `${p.color}${a.toFixed(3)})`;
        ctx.fill();
      }

      // Sparing champagne-gold fireworks bursts
      if (mode === "fireworks" && !reducedMotion) {
        if (now - lastBurst > 3800 + Math.random() * 2400 && sparks.length < 90) {
          spawnFireworkBurst();
          lastBurst = now;
        }
        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i];
          s.life += 1;
          if (s.life >= s.maxLife) {
            sparks.splice(i, 1);
            continue;
          }
          s.vx *= 0.985;
          s.vy = s.vy * 0.985 + 0.013;
          s.x += s.vx;
          s.y += s.vy;
          const fade = Math.pow(1 - s.life / s.maxLife, 1.55);

          const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.size * 3.4);
          grad.addColorStop(0, `${s.color}${(fade * 0.82).toFixed(3)})`);
          grad.addColorStop(1, `${s.color}0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size * 3.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Delicate glowing particle heart for Stage 9
      if (mode === "heart") {
        const cx = width / 2;
        const cy = height < 720 ? height * 0.34 : height * 0.38;
        const baseScale = Math.min(width, height) * (width < 640 ? 0.019 : 0.0175);
        const breathe = reducedMotion ? 1 : 1 + Math.sin(time * 0.022) * 0.032;
        const scale = baseScale * breathe;

        // Soft volumetric heart glow behind particles
        const ambientGlow = ctx.createRadialGradient(
          cx,
          cy,
          8,
          cx,
          cy,
          scale * 22
        );
        ambientGlow.addColorStop(0, "rgba(212, 140, 160, 0.16)");
        ambientGlow.addColorStop(0.5, "rgba(184, 120, 150, 0.06)");
        ambientGlow.addColorStop(1, "rgba(184, 120, 150, 0)");
        ctx.fillStyle = ambientGlow;
        ctx.beginPath();
        ctx.arc(cx, cy, scale * 22, 0, Math.PI * 2);
        ctx.fill();

        for (const m of heartMotes) {
          if (!reducedMotion) {
            m.phase += m.speed;
          }
          const t = m.t + (reducedMotion ? 0 : Math.sin(m.phase * 0.5) * 0.018);
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(
            13 * Math.cos(t) -
            5 * Math.cos(2 * t) -
            2 * Math.cos(3 * t) -
            Math.cos(4 * t)
          );
          const jitter = 1 + m.offsetR * 0.11;
          const x =
            cx +
            hx * scale * jitter +
            (reducedMotion ? 0 : Math.sin(m.phase) * m.driftX * 0.6);
          const y =
            cy +
            hy * scale * jitter +
            (reducedMotion ? 0 : Math.cos(m.phase * 0.9) * m.driftY * 0.6);
          const alpha = 0.34 + 0.48 * (0.5 + 0.5 * Math.sin(m.phase * 1.4));

          const glow = ctx.createRadialGradient(x, y, 0, x, y, m.size * 3.8);
          glow.addColorStop(0, `${m.color}${alpha.toFixed(3)})`);
          glow.addColorStop(0.45, `${m.color}${(alpha * 0.4).toFixed(3)})`);
          glow.addColorStop(1, `${m.color}0)`);
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(x, y, m.size * 3.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [intensity, mode]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1]"
    />
  );
}
