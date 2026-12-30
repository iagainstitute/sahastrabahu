"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { RotateCcw } from "lucide-react";
import type { Locale } from "@/data/content";
import sahastrabahuData from "@/data/sahastrabahuParticles.json";

interface ShivaParticleFormationProps {
  locale: Locale;
}

interface StarParticle {
  tx: number;
  ty: number;
  sx: number;
  sy: number;
  b: number;
  kind: number; // 0 = crisp stipple grain, 1 = hero glow star, 2 = tilak/crown ivory highlight
  delay: number;
  duration: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  size: number;
  inFaceCore: boolean;
}

interface AmbientMote {
  x: number;
  y: number;
  vy: number;
  vx: number;
  r: number;
  phase: number;
  alpha: number;
}

// Evenly spaced along the open wheel arc (-218 deg bottom-left -> -90 deg top -> +38 deg bottom-right)
const VIRTUES = [
  { en: "Bliss", hi: "आनंद" },
  { en: "Purity", hi: "पवित्रता" },
  { en: "Power", hi: "शक्ति" },
  { en: "Wisdom", hi: "ज्ञान" },
  { en: "Peace", hi: "शांति" },
  { en: "Courage", hi: "साहस" },
  { en: "Dharma", hi: "धर्म" },
] as const;

const ARC_START_DEG = -218; // bottom-left corner (words enter softly from here)
const ARC_END_DEG = 38; // bottom-right corner (words glide softly inward and wrap to start)
const ARC_FADE_SPAN = 30; // degrees of smooth cubic fade-in / fade-out at both corners
const ORBIT_DEG_PER_SEC = 7.2; // serene, slow regal rotation (~50s full cycle)
const INITIAL_OFFSET_DEG = -90; // Bliss crowns the top at load

function createGlowSprite(r: number, g: number, b: number): HTMLCanvasElement {
  const size = 28;
  const off = document.createElement("canvas");
  off.width = size;
  off.height = size;
  const ctx = off.getContext("2d");
  if (ctx) {
    const h = size / 2;
    const grad = ctx.createRadialGradient(h, h, 0, h, h, h);
    grad.addColorStop(0, "rgba(255, 250, 232, 1)");
    grad.addColorStop(0.28, `rgba(${r}, ${g}, ${b}, 0.88)`);
    grad.addColorStop(0.6, `rgba(${r}, ${g}, ${b}, 0.24)`);
    grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  return off;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function smoothstep(t: number): number {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
}

// Wrap angle cleanly into [ARC_START_DEG, ARC_START_DEG + 360)
function wrapArcAngle(deg: number): number {
  return ((((deg - ARC_START_DEG) % 360) + 360) % 360) + ARC_START_DEG;
}

export function ShivaParticleFormation({ locale }: ShivaParticleFormationProps) {
  const isHi = locale === "hi";
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const virtueRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const startTimeRef = useRef<number | null>(null);
  const hasEnteredRef = useRef(false);
  const mouseRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });
  const [replayTick, setReplayTick] = useState(0);

  const handleReplay = () => {
    startTimeRef.current = performance.now();
    hasEnteredRef.current = true;
    setReplayTick((n) => n + 1);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    };
  };

  const handlePointerLeave = () => {
    mouseRef.current.active = false;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      hasEnteredRef.current = true;
    }

    const goldSprite = createGlowSprite(242, 196, 98);
    const ivorySprite = createGlowSprite(255, 240, 200);

    // Load exact aligned transparent antique-gold stipple engraving of King Sahastrabahu
    const artImg = new Image();
    let imgReady = false;
    artImg.onload = () => {
      imgReady = true;
    };
    artImg.src = "/images/sahastrabahu-constellation.webp";

    // Build deterministic 4,600-star particle list that descends gracefully from ABOVE
    const rawPts = sahastrabahuData.points as number[][];
    const [tilakNx, tilakNy] = sahastrabahuData.tilak as [number, number];

    const particles: StarParticle[] = rawPts.map(([tx, ty, b, kind], i) => {
      const h1 = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
      const r1 = h1 - Math.floor(h1);
      const h2 = Math.sin(i * 93.989 + 19.123) * 28471.1234;
      const r2 = h2 - Math.floor(h2);
      const h3 = Math.sin(i * 45.164 + 63.721) * 19384.5678;
      const r3 = h3 - Math.floor(h3);
      const h4 = Math.sin(i * 71.331 + 37.419) * 31947.8211;
      const r4 = h4 - Math.floor(h4);

      const spreadX = (r1 + r4 - 1) * 0.54;
      const sx = Math.min(0.96, Math.max(0.04, tx + spreadX));
      const sy = -0.04 - r2 * 0.74 - (1 - ty) * 0.14;

      const delay = 0.04 + r2 * 0.66 + ty * 0.42;
      const duration = 1.55 + r3 * 0.85;

      // Keep royal face crisp after settling while arms, weapons & crown shimmer brightly
      const dx = (tx - tilakNx) / 0.062;
      const dy = (ty - (tilakNy + 0.044)) / 0.068;
      const inFaceCore = dx * dx + dy * dy < 1.0;

      return {
        tx,
        ty,
        sx,
        sy,
        b,
        kind,
        delay,
        duration,
        swayAmp: 0.012 + r1 * 0.032,
        swayFreq: 1.7 + r3 * 2.3,
        phase: r1 * Math.PI * 2,
        size: kind === 2 ? 0.84 : kind === 1 ? 0.78 + b * 0.34 : 0.72 + b * 0.32,
        inFaceCore,
      };
    });

    const motes: AmbientMote[] = Array.from({ length: 24 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      vy: 0.012 + Math.random() * 0.022,
      vx: (Math.random() - 0.5) * 0.01,
      r: 0.75 + Math.random() * 1.15,
      phase: i * 1.37,
      alpha: 0.18 + Math.random() * 0.32,
    }));

    let raf = 0;
    let width = 0;
    let height = 0;
    let isVisible = true;
    let lastNow = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(120, rect.width);
      height = Math.max(120, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisible = entry?.isIntersecting ?? true;
        if (isVisible && !hasEnteredRef.current) {
          hasEnteredRef.current = true;
          startTimeRef.current = performance.now();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(canvas);
    window.addEventListener("resize", resize, { passive: true });

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (!isVisible) return;

      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;

      const sec = now * 0.001;
      const elapsed = prefersReduced
        ? 10
        : hasEnteredRef.current && startTimeRef.current !== null
          ? (now - startTimeRef.current) / 1000
          : 0;

      ctx.clearRect(0, 0, width, height);

      // Fit Sahastrabahu cleanly inside the open orbital virtues arc with generous margin around fingertips
      const isCompact = width < 460;
      const box = Math.min(width, height) * (isCompact ? 0.72 : 0.76);
      const scale = Math.max(0.54, Math.min(1.18, box / 460));
      const ox = (width - box) * 0.5;
      const oy = (height - box) * 0.5 + box * 0.065;

      const eyeX = ox + tilakNx * box;
      const eyeY = oy + tilakNy * box;

      // Soft warm sacred aura blooming behind King Sahastrabahu's crown & Tilak
      const auraStrength = Math.min(1, Math.max(0, (elapsed - 1.2) / 1.7));
      if (auraStrength > 0.01) {
        const breathe = 0.94 + 0.06 * Math.sin(sec * 1.3);
        const haloR = box * 0.30 * breathe;
        const hg = ctx.createRadialGradient(eyeX, eyeY + box * 0.02, 0, eyeX, eyeY + box * 0.02, haloR);
        hg.addColorStop(0, `rgba(255, 222, 138, ${0.22 * auraStrength})`);
        hg.addColorStop(0.38, `rgba(217, 158, 52, ${0.08 * auraStrength})`);
        hg.addColorStop(1, "rgba(217, 158, 52, 0)");
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.arc(eyeX, eyeY + box * 0.02, haloR, 0, Math.PI * 2);
        ctx.fill();
      }

      // Gently materialize the ultra-crisp antique-gold stipple engraving out of the settling stardust
      const imgReveal = prefersReduced
        ? 1
        : Math.min(1, Math.max(0, (elapsed - 1.45) / 1.65));
      const imgAlpha = easeOutCubic(imgReveal) * 0.76;
      if (imgReady && imgAlpha > 0.01) {
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = imgAlpha;
        ctx.drawImage(artImg, ox, oy, box, box);
      }

      // Render 4,600 descending & live shimmering stardust particles over every arm, weapon & crown contour
      const mouse = mouseRef.current;
      const repelR = Math.max(54, box * 0.13);
      const repelRSq = repelR * repelR;

      ctx.globalCompositeOperation = "lighter";

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const rawT = (elapsed - p.delay) / p.duration;
        if (rawT <= 0) continue;

        const progress = Math.min(1, rawT);
        const e = easeOutCubic(progress);

        const drift = (1 - e) * Math.sin(progress * Math.PI * 2 + p.phase) * p.swayAmp;
        let nx = p.sx + (p.tx - p.sx) * e + drift;
        let ny = p.sy + (p.ty - p.sy) * e;

        if (progress > 0.85) {
          const calm = (progress - 0.85) / 0.15;
          nx += Math.sin(sec * p.swayFreq * 0.42 + p.phase) * 0.001 * calm;
          ny += Math.cos(sec * p.swayFreq * 0.34 + p.phase * 1.4) * 0.0011 * calm;
        }

        let px = ox + nx * box;
        let py = oy + ny * box;

        if (mouse.active && progress > 0.55) {
          const mx = px - mouse.x;
          const my = py - mouse.y;
          const d2 = mx * mx + my * my;
          if (d2 < repelRSq && d2 > 0.1) {
            const d = Math.sqrt(d2);
            const push = (1 - d / repelR) * (1 - d / repelR) * 18;
            px += (mx / d) * push;
            py += (my / d) * push;
          }
        }

        const fadeIn = Math.min(1, rawT * 2.2);
        const topEdgeFade = Math.min(1, Math.max(0, py / (height * 0.14)));
        const twinkle =
          p.kind === 2
            ? 0.65 + 0.35 * Math.sin(sec * 3.1 + p.phase * 8.3)
            : 0.68 + 0.32 * Math.sin(sec * 2.7 + p.phase * 7.1);

        const settleDim = p.inFaceCore
          ? 1 - imgReveal * 0.85
          : p.kind === 2
            ? 1 - imgReveal * 0.65
            : 1 - imgReveal * 0.36;

        const alpha = Math.min(1, p.b * fadeIn * topEdgeFade * twinkle * settleDim);

        if (p.kind === 0) {
          const gs = Math.max(1.0, p.size * 1.6 * scale);
          ctx.globalAlpha = alpha * 0.82;
          ctx.fillStyle = "#F2C86A";
          ctx.fillRect(px - gs * 0.5, py - gs * 0.5, gs, gs);
        } else {
          const drawSz = p.size * scale * (progress < 1 ? 3.2 : 2.8);
          ctx.globalAlpha = alpha * (p.kind === 2 ? 0.7 : 0.76);
          ctx.drawImage(
            p.kind === 2 ? ivorySprite : goldSprite,
            px - drawSz * 0.5,
            py - drawSz * 0.5,
            drawSz,
            drawSz
          );
        }

        if (progress > 0.05 && progress < 0.90 && topEdgeFade > 0.05) {
          const trailLen = (1 - e) * 24 * scale;
          ctx.globalAlpha = alpha * 0.28;
          ctx.fillStyle = p.kind === 2 ? "#FFF4D8" : "#F6D27A";
          ctx.fillRect(px - 0.5 * scale, py - trailLen, Math.max(0.75, 0.9 * scale), trailLen);
        }
      }

      // Soft ambient floating stardust motes drifting slowly upward
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.y -= m.vy * dt;
        m.x += (m.vx + Math.sin(sec * 0.9 + m.phase) * 0.008) * dt;
        if (m.y < -0.05) {
          m.y = 1.05;
          m.x = 0.1 + Math.random() * 0.8;
        }
        const msz = m.r * 4.8 * scale;
        ctx.globalAlpha = m.alpha * (0.62 + 0.38 * Math.sin(sec * 2.1 + m.phase));
        ctx.drawImage(goldSprite, m.x * width - msz * 0.5, m.y * height - msz * 0.5, msz, msz);
      }

      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;

      // Update slow upright open-arc virtue carousel (zero React re-renders per frame!)
      // Words glide slowly left -> top -> right corner, fade softly inward, and re-emerge from the other side.
      const orbitReveal = prefersReduced ? 1 : smoothstep((elapsed - 1.55) / 1.15);
      const orbitAdvance = prefersReduced ? 0 : Math.max(0, elapsed - 0.8) * ORBIT_DEG_PER_SEC;
      const orbCx = width * 0.5;
      const orbCy = height * 0.51;
      const orbRx = width * (isCompact ? 0.405 : 0.445);
      const orbRy = height * (isCompact ? 0.435 : 0.445);
      const step = 360 / VIRTUES.length;

      for (let i = 0; i < VIRTUES.length; i++) {
        const el = virtueRefs.current[i];
        if (!el) continue;

        const deg = wrapArcAngle(INITIAL_OFFSET_DEG + i * step + orbitAdvance);
        const rad = (deg * Math.PI) / 180;

        // Visible only on the open arc [ARC_START_DEG, ARC_END_DEG] wrapping smoothly around the king
        let arcAlpha = 0;
        if (deg >= ARC_START_DEG && deg <= ARC_END_DEG) {
          const fadeIn = smoothstep((deg - ARC_START_DEG) / ARC_FADE_SPAN);
          const fadeOut = smoothstep((ARC_END_DEG - deg) / ARC_FADE_SPAN);
          arcAlpha = Math.min(fadeIn, fadeOut);
        }

        const x = orbCx + orbRx * Math.cos(rad);
        const y = orbCy + orbRy * Math.sin(rad);
        const scaleWord = 0.86 + arcAlpha * 0.14;

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scaleWord.toFixed(3)})`;
        el.style.opacity = (arcAlpha * orbitReveal * 0.84).toFixed(3);
      }
    };

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [replayTick]);

  return (
    <div className="relative w-full">
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="relative mx-auto aspect-square w-full max-w-[600px] touch-pan-y select-none overflow-hidden"
      >
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Animated golden stardust particles descending from above to form King Sahastrabahu with a radiant wheel of outstretched arms holding ancient weapons, surrounded by slowly orbiting virtues"
          className="relative z-10 block h-full w-full"
        />

        {/* Upright bilingual virtues slowly gliding along the open wheel arc and wrapping across both bottom corners */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20">
          {VIRTUES.map((v, idx) => (
            <span
              key={v.en}
              ref={(el) => {
                virtueRefs.current[idx] = el;
              }}
              style={{ opacity: 0, willChange: "transform, opacity" }}
              className={`absolute left-0 top-0 whitespace-nowrap text-[#EDE6DA]/90 ${isHi
                ? "font-devanagari text-[11px] tracking-[0.04em] sm:text-sm"
                : "font-serif-editorial text-xs italic tracking-[0.06em] sm:text-[15px]"
                }`}
            >
              {isHi ? v.hi : v.en}
            </span>
          ))}
        </div>
      </div>

      {/* Subtle hairline replay link so visitors can re-watch the particle descent anytime */}
      {/* <div className="mt-1 flex justify-center">
        <button
          type="button"
          onClick={handleReplay}
          className={`group inline-flex cursor-pointer items-center gap-1.5 px-3 py-1 text-[#B8A68A]/65 transition-colors duration-300 hover:text-[#F2C464] ${
            isHi
              ? "font-devanagari text-xs"
              : "font-ui text-[9px] uppercase tracking-[0.26em]"
          }`}
        >
          <RotateCcw className="h-3 w-3 transition-transform duration-500 group-hover:-rotate-180" />
          <span>{isHi ? "पुनः देखें" : "Replay"}</span>
        </button>
      </div> */}
    </div>
  );
}
