"use client";

import { useEffect, useRef } from "react";

interface SmokePuff {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  age: number;
  maxAge: number;
  phase: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  age: number;
  maxAge: number;
}

interface LiveAkhandDeepProps {
  alt: string;
}

// Exact pixel-measured brass cotton wick inside the-flame.jpg (800x450, 16:9)
const WICK_X = 0.6394;
const WICK_Y = 0.4689;

export function LiveAkhandDeep({ alt }: LiveAkhandDeepProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    let raf = 0;
    let width = 0;
    let height = 0;
    let isVisible = true;
    let lastTime = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.04 }
    );
    observer.observe(canvas);
    window.addEventListener("resize", resize, { passive: true });

    const smoke: SmokePuff[] = Array.from({ length: 18 }, (_, i) => ({
      x: width * WICK_X + (Math.random() - 0.5) * 6,
      y: height * (WICK_Y - 0.14) - (i / 18) * height * 0.28,
      r: 4 + Math.random() * 7,
      vx: 2 + (Math.random() - 0.35) * 7,
      vy: -(20 + Math.random() * 16),
      alpha: 0.1 + Math.random() * 0.09,
      age: (i / 18) * 4.0,
      maxAge: 3.4 + Math.random() * 1.8,
      phase: Math.random() * Math.PI * 2,
    }));

    const sparks: Spark[] = [];
    let sparkTimer = 0;

    const spawnSmoke = (swayTipX: number, tipY: number): SmokePuff => ({
      x: swayTipX + (Math.random() - 0.5) * 3,
      y: tipY,
      r: 3 + Math.random() * 4.5,
      vx: 2.5 + (Math.random() - 0.4) * 9,
      vy: -(22 + Math.random() * 18),
      alpha: 0.11 + Math.random() * 0.08,
      age: 0,
      maxAge: 3.2 + Math.random() * 1.8,
      phase: Math.random() * Math.PI * 2,
    });

    const spawnSpark = (swayTipX: number, tipY: number): Spark => ({
      x: swayTipX + (Math.random() - 0.5) * 4,
      y: tipY + height * 0.02,
      vx: (Math.random() - 0.45) * 20,
      vy: -(28 + Math.random() * 38),
      r: 0.8 + Math.random() * 1.35,
      alpha: 0.82 + Math.random() * 0.18,
      age: 0,
      maxAge: 0.85 + Math.random() * 1.15,
    });

    const flameIntensityAt = (sec: number) =>
      1.0 +
      0.1 * Math.sin(sec * 7.6) +
      0.065 * Math.sin(sec * 14.3 + 1.1) +
      0.04 * Math.sin(sec * 23.8 + 2.4) +
      0.035 * Math.cos(sec * 4.1);

    const drawTeardrop = (
      wx: number,
      wy: number,
      w: number,
      h: number,
      swayX: number,
      bendMidX: number,
      colorCore: string,
      colorMid: string,
      colorTip: string
    ) => {
      const grad = ctx.createLinearGradient(wx, wy, wx + swayX, wy - h);
      grad.addColorStop(0, colorCore);
      grad.addColorStop(0.42, colorMid);
      grad.addColorStop(0.82, colorTip);
      grad.addColorStop(1, "rgba(217, 72, 12, 0)");

      ctx.beginPath();
      ctx.moveTo(wx, wy + w * 0.24);
      ctx.bezierCurveTo(
        wx - w * 1.12,
        wy - h * 0.14,
        wx - w * 0.62 + bendMidX,
        wy - h * 0.6,
        wx + swayX,
        wy - h
      );
      ctx.bezierCurveTo(
        wx + w * 0.62 + bendMidX,
        wy - h * 0.6,
        wx + w * 1.12,
        wy - h * 0.14,
        wx,
        wy + w * 0.24
      );
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
    };

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (isVisible && width > 10) {
        const sec = now * 0.001;
        const wx = width * WICK_X;
        const wy = height * WICK_Y;
        const flicker = flameIntensityAt(sec);
        const sway =
          Math.sin(sec * 4.1) * (width * 0.0072) +
          Math.sin(sec * 9.8 + 0.7) * (width * 0.0036) +
          Math.cos(sec * 17.4) * (width * 0.0016);
        const bendMid = sway * 0.42 + Math.sin(sec * 11.2) * (width * 0.0014);

        const fH = height * 0.152 * (0.93 + (flicker - 1) * 0.58);
        const fW = width * 0.0148 * (0.95 + (flicker - 1) * 0.26);
        const tipX = wx + sway;
        const tipY = wy - fH;

        ctx.clearRect(0, 0, width, height);

        // 0. Softly mask ONLY the static photographed white flame core above the brass dish
        ctx.save();
        const maskCx = wx + width * 0.0005;
        const maskCy = wy - height * 0.07;
        const maskRx = width * 0.0135;
        const maskRy = height * 0.068;
        ctx.translate(maskCx, maskCy);
        ctx.scale(1, maskRy / maskRx);
        const eraseGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, maskRx);
        eraseGrad.addColorStop(0, "rgba(22, 13, 5, 0.92)");
        eraseGrad.addColorStop(0.55, "rgba(20, 11, 4, 0.82)");
        eraseGrad.addColorStop(0.85, "rgba(18, 10, 3, 0.35)");
        eraseGrad.addColorStop(1, "rgba(18, 10, 3, 0)");
        ctx.fillStyle = eraseGrad;
        ctx.beginPath();
        ctx.arc(0, 0, maskRx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // 1. Dynamic real firelight bounce on the Shiva Lingam & carved stone pillar
        ctx.save();
        ctx.globalCompositeOperation = "screen";

        const pillarGlow = ctx.createRadialGradient(
          width * 0.76,
          height * 0.39,
          0,
          width * 0.76,
          height * 0.39,
          width * 0.28
        );
        const pAlpha = 0.135 * flicker;
        pillarGlow.addColorStop(0, `rgba(255, 178, 72, ${pAlpha})`);
        pillarGlow.addColorStop(0.5, `rgba(217, 118, 28, ${pAlpha * 0.48})`);
        pillarGlow.addColorStop(1, "rgba(217, 118, 28, 0)");
        ctx.fillStyle = pillarGlow;
        ctx.fillRect(width * 0.44, 0, width * 0.56, height * 0.88);

        const lingamGlow = ctx.createRadialGradient(
          width * 0.35,
          height * 0.42,
          0,
          width * 0.35,
          height * 0.42,
          width * 0.22
        );
        const lAlpha = 0.08 * flicker;
        lingamGlow.addColorStop(0, `rgba(255, 192, 88, ${lAlpha})`);
        lingamGlow.addColorStop(1, "rgba(217, 128, 30, 0)");
        ctx.fillStyle = lingamGlow;
        ctx.fillRect(0, height * 0.08, width * 0.62, height * 0.78);

        const brassRim = ctx.createRadialGradient(
          wx,
          wy + height * 0.012,
          0,
          wx,
          wy + height * 0.015,
          width * 0.075
        );
        brassRim.addColorStop(0, `rgba(255, 224, 148, ${0.3 * flicker})`);
        brassRim.addColorStop(0.5, `rgba(235, 142, 32, ${0.14 * flicker})`);
        brassRim.addColorStop(1, "rgba(235, 142, 32, 0)");
        ctx.fillStyle = brassRim;
        ctx.beginPath();
        ctx.arc(wx, wy + height * 0.012, width * 0.075, 0, Math.PI * 2);
        ctx.fill();

        const haloR = height * (0.32 + (flicker - 1) * 0.14);
        const halo = ctx.createRadialGradient(
          wx + sway * 0.3,
          wy - height * 0.075,
          0,
          wx,
          wy - height * 0.07,
          haloR
        );
        halo.addColorStop(0, `rgba(255, 226, 145, ${0.5 * flicker})`);
        halo.addColorStop(0.28, `rgba(248, 162, 46, ${0.24 * flicker})`);
        halo.addColorStop(0.62, `rgba(205, 92, 16, ${0.08 * flicker})`);
        halo.addColorStop(1, "rgba(205, 92, 16, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(wx, wy - height * 0.07, haloR, 0, Math.PI * 2);
        ctx.fill();

        // 3. Multi-layer swaying realistic ghee-lamp flame
        drawTeardrop(
          wx,
          wy,
          fW * 1.48,
          fH * 1.12,
          sway * 1.24,
          bendMid * 1.2,
          "rgba(255, 152, 28, 0.62)",
          "rgba(242, 108, 18, 0.45)",
          "rgba(217, 68, 10, 0.18)"
        );
        drawTeardrop(
          wx,
          wy,
          fW * 0.98,
          fH * 0.95,
          sway,
          bendMid,
          "rgba(255, 246, 200, 0.96)",
          "rgba(255, 186, 56, 0.9)",
          "rgba(235, 104, 14, 0.36)"
        );
        drawTeardrop(
          wx,
          wy + 1,
          fW * 0.48,
          fH * 0.52,
          sway * 0.42,
          bendMid * 0.45,
          "rgba(255, 255, 248, 0.98)",
          "rgba(255, 238, 168, 0.9)",
          "rgba(255, 184, 62, 0.35)"
        );

        const wickKiss = ctx.createRadialGradient(wx, wy + 0.5, 0, wx, wy + 0.5, fW * 0.55);
        wickKiss.addColorStop(0, "rgba(182, 206, 255, 0.34)");
        wickKiss.addColorStop(0.6, "rgba(255, 224, 142, 0.22)");
        wickKiss.addColorStop(1, "rgba(255, 184, 62, 0)");
        ctx.fillStyle = wickKiss;
        ctx.beginPath();
        ctx.arc(wx, wy + 0.5, fW * 0.55, 0, Math.PI * 2);
        ctx.fill();

        sparkTimer += dt;
        if (sparkTimer > 0.36 && sparks.length < 9) {
          sparkTimer = 0;
          if (Math.random() < 0.78) sparks.push(spawnSpark(tipX, tipY));
        }
        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i];
          s.age += dt;
          if (s.age >= s.maxAge) {
            sparks.splice(i, 1);
            continue;
          }
          s.x += (s.vx + Math.sin(sec * 8 + i) * 9) * dt;
          s.y += s.vy * dt;
          const life = 1 - s.age / s.maxAge;
          const sa = s.alpha * life * life;
          ctx.fillStyle = `rgba(255, 224, 134, ${sa})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r * (0.6 + life * 0.5), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // 4. Delicate curling translucent lamp smoke wisps
        for (let i = 0; i < smoke.length; i++) {
          const sm = smoke[i];
          sm.age += dt;
          if (sm.age >= sm.maxAge || sm.y < -30) {
            smoke[i] = spawnSmoke(tipX, tipY);
            continue;
          }
          const t = sm.age / sm.maxAge;
          sm.x += (sm.vx + Math.sin(sec * 2.1 + sm.phase + t * 5.2) * 14) * dt;
          sm.y += sm.vy * dt;
          const r = sm.r + t * 24;
          const a = sm.alpha * Math.sin(t * Math.PI) * 0.95;
          const sg = ctx.createRadialGradient(sm.x, sm.y, 0, sm.x, sm.y, r);
          sg.addColorStop(0, `rgba(235, 214, 184, ${a})`);
          sg.addColorStop(0.55, `rgba(184, 160, 128, ${a * 0.45})`);
          sg.addColorStop(1, "rgba(184, 160, 128, 0)");
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.arc(sm.x, sm.y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div className="group relative aspect-[16/9] w-full overflow-hidden bg-[#070605]">
      <img
        src="/images/the-flame.jpg"
        alt={alt}
        loading="lazy"
        className="h-full w-full object-cover"
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_44%,rgba(11,10,9,0.68)_88%,#0B0A09_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 border border-[#D9A441]/14 transition-colors duration-700 group-hover:border-[#D9A441]/28"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-3 h-4 w-4 border-l border-t border-[#D9A441]/55"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b border-r border-[#D9A441]/55"
      />
    </div>
  );
}
