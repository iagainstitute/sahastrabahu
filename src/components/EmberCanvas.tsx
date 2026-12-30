"use client";

import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  alpha: number;
  phase: number;
  life: number;
  maxLife: number;
}

interface EmberCanvasProps {
  className?: string;
  density?: "hero" | "section";
}

// Pre-bake a single soft golden glow sprite once so draw() never allocates gradients per frame
function createEmberSprite(): HTMLCanvasElement {
  const size = 64;
  const off = document.createElement("canvas");
  off.width = size;
  off.height = size;
  const octx = off.getContext("2d");
  if (octx) {
    const half = size / 2;
    const g = octx.createRadialGradient(half, half, 0, half, half, half);
    g.addColorStop(0, "rgba(255, 224, 146, 1)");
    g.addColorStop(0.28, "rgba(246, 198, 102, 0.72)");
    g.addColorStop(0.58, "rgba(217, 152, 48, 0.22)");
    g.addColorStop(1, "rgba(217, 152, 48, 0)");
    octx.fillStyle = g;
    octx.fillRect(0, 0, size, size);
  }
  return off;
}

export function EmberCanvas({ className = "", density = "hero" }: EmberCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    const sprite = createEmberSprite();

    let raf = 0;
    let width = 0;
    let height = 0;
    let isVisible = true;
    let lastTime = performance.now();

    const isMobile = window.innerWidth < 768;
    const count =
      density === "hero" ? (isMobile ? 16 : 32) : isMobile ? 10 : 20;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawn = (randomY = false): Particle => ({
      x: Math.random() * width,
      y: randomY ? Math.random() * height : height + Math.random() * 32,
      r: 0.75 + Math.random() * 1.85,
      vy: 12 + Math.random() * 22,
      vx: (Math.random() - 0.5) * 9,
      alpha: 0.2 + Math.random() * 0.52,
      phase: Math.random() * Math.PI * 2,
      life: randomY ? Math.random() * 8 : 0,
      maxLife: 6 + Math.random() * 8,
    });

    resize();
    const particles: Particle[] = Array.from({ length: count }, () => spawn(true));

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    observer.observe(canvas);

    const onVisibility = () => {
      isVisible = !document.hidden;
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("resize", resize, { passive: true });

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (isVisible) {
        ctx.clearRect(0, 0, width, height);
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.life += dt;
          p.y -= p.vy * dt;
          p.x += (p.vx + Math.sin(now * 0.0007 + p.phase) * 6.5) * dt;

          if (p.y < -20 || p.life >= p.maxLife) {
            particles[i] = spawn(false);
            continue;
          }

          const progress = p.life / p.maxLife;
          const fadeIn = Math.min(1, progress * 4.5);
          const fadeOut = Math.max(0, 1 - Math.max(0, progress - 0.65) / 0.35);
          const flicker = 0.78 + 0.22 * Math.sin(now * 0.004 + p.phase * 3);
          const drawSize = p.r * 7.2;

          ctx.globalAlpha = p.alpha * fadeIn * fadeOut * flicker;
          ctx.drawImage(sprite, p.x - drawSize * 0.5, p.y - drawSize * 0.5, drawSize, drawSize);
        }
        ctx.globalAlpha = 1;
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", resize);
    };
  }, [density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
}
