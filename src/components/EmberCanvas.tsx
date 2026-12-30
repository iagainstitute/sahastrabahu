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

export function EmberCanvas({ className = "", density = "hero" }: EmberCanvasProps) {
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

    const isMobile = window.innerWidth < 768;
    const count =
      density === "hero" ? (isMobile ? 18 : 38) : isMobile ? 12 : 24;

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
      y: randomY ? Math.random() * height : height + Math.random() * 40,
      r: 0.7 + Math.random() * 1.9,
      vy: 11 + Math.random() * 24,
      vx: (Math.random() - 0.5) * 10,
      alpha: 0.18 + Math.random() * 0.55,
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
      if (document.hidden) isVisible = false;
      else isVisible = true;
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
          p.x += (p.vx + Math.sin(now * 0.0007 + p.phase) * 7) * dt;

          const progress = p.life / p.maxLife;
          const fadeIn = Math.min(1, progress * 4.5);
          const fadeOut = Math.max(0, 1 - Math.max(0, progress - 0.65) / 0.35);
          const flicker = 0.75 + 0.25 * Math.sin(now * 0.004 + p.phase * 3);
          const a = p.alpha * fadeIn * fadeOut * flicker;

          if (p.y < -20 || p.life >= p.maxLife) {
            particles[i] = spawn(false);
            continue;
          }

          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.6);
          g.addColorStop(0, `rgba(246, 206, 118, ${a})`);
          g.addColorStop(0.45, `rgba(217, 164, 65, ${a * 0.45})`);
          g.addColorStop(1, "rgba(217, 164, 65, 0)");

          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 3.6, 0, Math.PI * 2);
          ctx.fill();
        }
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
