"use client";

import { useEffect, useRef } from "react";
import type { MotionValue } from "framer-motion";

interface ChakraSparkRingProps {
  scrollProgress: MotionValue<number>;
}

interface TangentialSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  maxAge: number;
  heat: number; // 0 = deep ember orange, 1 = incandescent white-gold core
  width: number;
  drag: number;
  gravityScale: number;
  streak: number;
  hasStruck: boolean;
}

interface StrikeFlash {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  r: number;
}

interface RimFilament {
  angle: number;
  arcLen: number;
  speed: number;
  alpha: number;
  radiusOffset: number;
  width: number;
  hueWarm: number;
}

// Exact radii inside inset-[-42%] (1.84 * B) canvas:
// - Outer molten roll stays locked to the outermost calibration SVG ring (r=246/500 = 0.492*B)
// - Sparks launch from the spinning Chakra's own serrated blade tips (0.482 * 0.82*B = 0.3952*B)
const OUTER_RING_R_FRAC = 0.2674;
const CHAKRA_TIP_R_FRAC = 0.2148;

export function ChakraSparkRing({ scrollProgress }: ChakraSparkRingProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let width = 0;
    let height = 0;
    let isVisible = true;
    let lastNow = performance.now();
    let sparkAcc = 0;
    let smoothIntensity = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(80, rect.width);
      height = Math.max(80, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);
    window.addEventListener("resize", resize, { passive: true });

    // Layered fibrous fiery ember filaments rolling calmly on the single outermost bezel line
    const rimFilaments: RimFilament[] = Array.from({ length: 24 }, (_, i) => ({
      angle: (i / 24) * Math.PI * 2 + Math.random() * 0.4,
      arcLen: 0.18 + Math.random() * 0.48,
      speed: 0.62 + Math.random() * 0.62,
      alpha: 0.08 + Math.random() * 0.14,
      radiusOffset: (Math.random() - 0.35) * 0.008,
      width: 0.8 + Math.random() * 1.5,
      hueWarm: Math.random(),
    }));

    const sparks: TangentialSpark[] = [];
    const flashes: StrikeFlash[] = [];

    const spawnBladeSpark = (
      cx: number,
      cy: number,
      bladeR: number,
      scale: number,
      kind: "grind" | "fling" | "drop"
    ) => {
      // Launch calmly off the spinning Chakra teeth around the perimeter (slight lower bias for falling embers)
      const ang =
        kind === "drop"
          ? Math.PI * (0.12 + Math.random() * 0.76)
          : Math.random() * Math.PI * 2;
      const rJitter = (Math.random() - 0.4) * 4 * scale;
      const sx = cx + Math.cos(ang) * (bladeR + rJitter);
      const sy = cy + Math.sin(ang) * (bladeR + rJitter);

      // Clockwise tangent direction matching the spinning Sudarshan Chakra
      const tx = -Math.sin(ang);
      const ty = Math.cos(ang);
      const nx = Math.cos(ang);
      const ny = Math.sin(ang);

      if (kind === "grind") {
        // Gentle ember sparks shearing off the teeth outward into the outer golden ring
        const tang = (42 + Math.random() * 44) * scale;
        const outward = (36 + Math.random() * 36) * scale;
        sparks.push({
          x: sx,
          y: sy,
          vx: tx * tang + nx * outward,
          vy: ty * tang + ny * outward,
          age: 0,
          maxAge: 0.9 + Math.random() * 0.6,
          heat: 0.48 + Math.random() * 0.42,
          width: (0.65 + Math.random() * 0.48) * scale,
          drag: 0.48 + Math.random() * 0.32,
          gravityScale: 0.55 + Math.random() * 0.4,
          streak: 2.5,
          hasStruck: false,
        });
      } else if (kind === "fling") {
        // Calm warm streaks drifting across the gap to kiss the outer golden ring
        const tang = (58 + Math.random() * 54) * scale;
        const outward = (52 + Math.random() * 40) * scale;
        sparks.push({
          x: sx,
          y: sy,
          vx: tx * tang + nx * outward,
          vy: ty * tang + ny * outward,
          age: 0,
          maxAge: 1.05 + Math.random() * 0.65,
          heat: 0.65 + Math.random() * 0.3,
          width: (0.78 + Math.random() * 0.58) * scale,
          drag: 0.42 + Math.random() * 0.28,
          gravityScale: 0.72 + Math.random() * 0.45,
          streak: 3.0,
          hasStruck: false,
        });
      } else {
        // Slow realistic falling embers breaking free from the lower Chakra blades
        const tang = (22 + Math.random() * 30) * scale;
        const outward = (28 + Math.random() * 30) * scale;
        sparks.push({
          x: sx,
          y: sy,
          vx: tx * tang + nx * outward,
          vy: ty * tang + ny * outward + 16 * scale,
          age: 0,
          maxAge: 1.25 + Math.random() * 0.78,
          heat: 0.52 + Math.random() * 0.38,
          width: (0.72 + Math.random() * 0.52) * scale,
          drag: 0.32 + Math.random() * 0.24,
          gravityScale: 0.92 + Math.random() * 0.55,
          streak: 2.7,
          hasStruck: false,
        });
      }
    };

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (!isVisible) return;

      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;

      const p = scrollProgress.get();
      const targetIntensity = Math.min(1, Math.max(0, (p - 0.72) / 0.20));
      smoothIntensity += (targetIntensity - smoothIntensity) * Math.min(1, dt * 6.5);

      ctx.clearRect(0, 0, width, height);

      if (smoothIntensity < 0.015) {
        if (sparks.length > 0) sparks.length = 0;
        if (flashes.length > 0) flashes.length = 0;
        return;
      }

      const sec = now * 0.001;
      const cx = width * 0.5;
      const cy = height * 0.5;
      const minDim = Math.min(width, height);
      const outerRingR = minDim * OUTER_RING_R_FRAC;
      const bladeR = minDim * CHAKRA_TIP_R_FRAC;
      const scale = Math.max(0.58, Math.min(1.18, minDim / 810));
      const intensity = smoothIntensity;

      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      // 1. Subtle fiery amber-gold glow breathing along the single outer bezel ring
      const pulse = 0.92 + 0.08 * Math.sin(sec * 5.8);
      const outerHaloR = outerRingR * 1.44;
      const haloGrad = ctx.createRadialGradient(
        cx,
        cy,
        outerRingR * 0.82,
        cx,
        cy,
        outerHaloR
      );
      haloGrad.addColorStop(0, "rgba(255, 160, 32, 0)");
      haloGrad.addColorStop(0.24, `rgba(255, 178, 52, ${0.19 * intensity * pulse})`);
      haloGrad.addColorStop(0.52, `rgba(224, 108, 18, ${0.095 * intensity * pulse})`);
      haloGrad.addColorStop(1, "rgba(205, 82, 8, 0)");
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, outerHaloR, 0, Math.PI * 2);
      ctx.fill();

      // 2. Single unified outer molten ember ring (NO second inner ring!)
      ctx.beginPath();
      ctx.arc(cx, cy, outerRingR, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(242, 146, 36, ${0.22 * intensity * pulse})`;
      ctx.lineWidth = 8.5 * scale;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, outerRingR, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 224, 138, ${0.30 * intensity * pulse})`;
      ctx.lineWidth = 2.1 * scale;
      ctx.stroke();

      // 3. Organic fibrous rotating ember filaments hugging the outer ring
      ctx.lineCap = "round";
      for (let i = 0; i < rimFilaments.length; i++) {
        const s = rimFilaments[i];
        s.angle += s.speed * dt;
        const sr = outerRingR + s.radiusOffset * minDim;
        const g = Math.round(158 + 72 * s.hueWarm);
        const b = Math.round(48 + 102 * s.hueWarm);
        ctx.beginPath();
        ctx.arc(cx, cy, sr, s.angle, s.angle + s.arcLen);
        ctx.strokeStyle = `rgba(255, ${g}, ${b}, ${s.alpha * intensity})`;
        ctx.lineWidth = s.width * scale;
        ctx.stroke();
      }

      // 4. Emit calm, tasteful sparks directly from the spinning Chakra blade tips
      const emitRate = 48 * intensity;
      sparkAcc += emitRate * dt;
      while (sparkAcc >= 1 && sparks.length < 95) {
        sparkAcc -= 1;
        const roll = Math.random();
        const kind = roll < 0.48 ? "grind" : roll < 0.74 ? "fling" : "drop";
        spawnBladeSpark(cx, cy, bladeR, scale, kind);
      }

      // 5. Step calm spark physics + subtle contact flash on hitting the outer ring
      const gravity = 115 * scale;

      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.age += dt;
        if (sp.age >= sp.maxAge) {
          sparks.splice(i, 1);
          continue;
        }

        const prevX = sp.x;
        const prevY = sp.y;
        const damp = Math.exp(-sp.drag * dt);
        sp.vx *= damp;
        sp.vy = sp.vy * damp + gravity * sp.gravityScale * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;

        // Collision / strike moment when a spark flying off the Chakra teeth hits the outer ring wall!
        const dx = sp.x - cx;
        const dy = sp.y - cy;
        const dist = Math.hypot(dx, dy);
        if (!sp.hasStruck && dist >= outerRingR && dist > 1) {
          sp.hasStruck = true;
          const nx = dx / dist;
          const ny = dy / dist;

          // Record subtle incandescent strike flare right at the contact point on the outer ring
          if (flashes.length < 12 && Math.random() < 0.28) {
            flashes.push({
              x: cx + nx * outerRingR,
              y: cy + ny * outerRingR,
              age: 0,
              maxAge: 0.18 + Math.random() * 0.10,
              r: (5.0 + Math.random() * 5.5) * scale,
            });
          }

          // Re-heat softly & deflect outward like a gentle spark glancing off metal
          sp.heat = Math.min(1, sp.heat + 0.18);
          const kickOut = (10 + Math.random() * 20) * scale;
          sp.vx += nx * kickOut;
          sp.vy += ny * kickOut;

          // Occasional delicate secondary ember falling out past the ring
          if (sparks.length < 95 && Math.random() < 0.10) {
            const tx = -ny;
            const ty = nx;
            const side = Math.random() < 0.5 ? 1 : -1;
            sparks.push({
              x: cx + nx * outerRingR,
              y: cy + ny * outerRingR,
              vx: tx * side * (24 + Math.random() * 34) * scale + nx * (18 + Math.random() * 28) * scale,
              vy: ty * side * (24 + Math.random() * 34) * scale + ny * (18 + Math.random() * 28) * scale,
              age: 0,
              maxAge: 0.7 + Math.random() * 0.55,
              heat: 0.7 + Math.random() * 0.25,
              width: (0.6 + Math.random() * 0.4) * scale,
              drag: 0.55,
              gravityScale: 0.9 + Math.random() * 0.45,
              streak: 2.3,
              hasStruck: true,
            });
          }
        }

        const tailX = sp.x - (sp.x - prevX) * sp.streak;
        const tailY = sp.y - (sp.y - prevY) * sp.streak;

        const life = 1 - sp.age / sp.maxAge;
        const fade = life * life * intensity;

        const g = Math.round(98 + 148 * life * sp.heat);
        const b = Math.round(18 + 190 * life * life * sp.heat);

        ctx.strokeStyle = `rgba(255, ${g}, ${b}, ${0.72 * fade})`;
        ctx.lineWidth = sp.width * (0.42 + 0.58 * life);
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(sp.x, sp.y);
        ctx.stroke();

        if (life > 0.34 && sp.heat > 0.52) {
          ctx.fillStyle = `rgba(255, 248, 224, ${0.58 * fade})`;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.width * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 6. Subtle brief contact flash flares where Chakra sparks strike the outer golden ring
      for (let i = flashes.length - 1; i >= 0; i--) {
        const fl = flashes[i];
        fl.age += dt;
        if (fl.age >= fl.maxAge) {
          flashes.splice(i, 1);
          continue;
        }
        const t = 1 - fl.age / fl.maxAge;
        const fg = ctx.createRadialGradient(fl.x, fl.y, 0, fl.x, fl.y, fl.r);
        fg.addColorStop(0, `rgba(255, 246, 214, ${0.42 * t * intensity})`);
        fg.addColorStop(0.45, `rgba(255, 184, 66, ${0.18 * t * intensity})`);
        fg.addColorStop(1, "rgba(255, 148, 32, 0)");
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(fl.x, fl.y, fl.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [scrollProgress]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-[-42%] z-[12] h-[184%] w-[184%]"
    />
  );
}
