"use client";

import { useEffect, useRef } from "react";

export type PixelatedCanvasProps = {
  src: string;
  width?: number;
  height?: number;
  cellSize?: number;
  dotScale?: number;
  shape?: "circle" | "square";
  backgroundColor?: string;
  grayscale?: boolean;
  className?: string;
  responsive?: boolean;
  dropoutStrength?: number;
  interactive?: boolean;
  distortionStrength?: number;
  distortionRadius?: number;
  distortionMode?: "repel" | "attract" | "swirl";
  followSpeed?: number;
  sampleAverage?: boolean;
  tintColor?: string;
  tintStrength?: number;
  maxFps?: number;
  objectFit?: "cover" | "contain" | "fill" | "none";
  jitterStrength?: number;
  jitterSpeed?: number;
  fadeOnLeave?: boolean;
  fadeSpeed?: number;
};

type DotSample = {
  x: number;
  y: number;
  r: number;
  g: number;
  b: number;
  a: number;
  drop: boolean;
  seed: number;
  distNorm: number;
};

function parseColor(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = Number.parseInt(full, 16);
  if (Number.isNaN(num)) return [217, 164, 65];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function hash2D(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

export function PixelatedCanvas({
  src,
  width = 800,
  height = 500,
  cellSize = 5,
  dotScale = 0.88,
  shape = "square",
  backgroundColor = "#070605",
  grayscale = false,
  className = "",
  responsive = true,
  dropoutStrength = 0.3,
  interactive = true,
  distortionStrength = 5,
  distortionRadius = 96,
  distortionMode = "swirl",
  followSpeed = 0.18,
  sampleAverage = true,
  tintColor = "#D9A441",
  tintStrength = 0.25,
  maxFps = 60,
  objectFit = "cover",
  jitterStrength = 1.6,
  jitterSpeed = 2.6,
  fadeOnLeave = true,
  fadeSpeed = 0.08,
}: PixelatedCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const samplesRef = useRef<DotSample[]>([]);
  const dimsRef = useRef<{ w: number; h: number }>({ w: width, h: height });
  const targetMouseRef = useRef<{ x: number; y: number }>({ x: -9999, y: -9999 });
  const animMouseRef = useRef<{ x: number; y: number }>({ x: -9999, y: -9999 });
  const pointerInsideRef = useRef(false);
  const activityRef = useRef(0);
  const revealRef = useRef(0);
  const hasEnteredRef = useRef(false);
  const modeRef = useRef(distortionMode);

  useEffect(() => {
    modeRef.current = distortionMode;
  }, [distortionMode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) revealRef.current = 1;

    let isCancelled = false;
    let isVisible = true;
    let raf = 0;
    let lastFrameTime = 0;
    const img = new Image();
    img.crossOrigin = "anonymous";

    const tintRgb = tintColor ? parseColor(tintColor) : null;
    const minFrameMs = maxFps > 0 ? 1000 / maxFps : 0;

    const computeSamples = () => {
      if (!img.complete || img.naturalWidth === 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = responsive ? canvas.getBoundingClientRect() : null;
      const displayW = Math.max(120, Math.round(rect?.width || width));
      const displayH = Math.max(120, Math.round(rect?.height || height));

      dimsRef.current = { w: displayW, h: displayH };
      canvas.width = Math.round(displayW * dpr);
      canvas.height = Math.round(displayH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const off = document.createElement("canvas");
      off.width = displayW;
      off.height = displayH;
      const offCtx = off.getContext("2d");
      if (!offCtx) return;

      const isTransparentBg =
        !backgroundColor || backgroundColor === "transparent";
      if (isTransparentBg) {
        offCtx.clearRect(0, 0, displayW, displayH);
      } else {
        offCtx.fillStyle = backgroundColor;
        offCtx.fillRect(0, 0, displayW, displayH);
      }

      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      let drawX = 0;
      let drawY = 0;
      let drawW = displayW;
      let drawH = displayH;

      if (objectFit === "cover") {
        const scale = Math.max(displayW / iw, displayH / ih);
        drawW = iw * scale;
        drawH = ih * scale;
        drawX = (displayW - drawW) / 2;
        drawY = (displayH - drawH) / 2;
      } else if (objectFit === "contain") {
        const scale = Math.min(displayW / iw, displayH / ih);
        drawW = iw * scale;
        drawH = ih * scale;
        drawX = (displayW - drawW) / 2;
        drawY = (displayH - drawH) / 2;
      } else if (objectFit === "none") {
        drawW = iw;
        drawH = ih;
        drawX = (displayW - iw) / 2;
        drawY = (displayH - ih) / 2;
      }

      offCtx.drawImage(img, drawX, drawY, drawW, drawH);
      const imageData = offCtx.getImageData(0, 0, displayW, displayH).data;

      // Adapt cell step smoothly on narrow mobile screens so dots stay crisp & fast
      const step = Math.max(2, displayW < 460 ? Math.max(3, cellSize - 1) : cellSize);
      const cx = displayW * 0.5;
      const cy = displayH * 0.55;
      const maxDist = Math.hypot(displayW * 0.5, displayH * 0.55) || 1;
      const samples: DotSample[] = [];

      for (let y = 0; y < displayH; y += step) {
        const gy = Math.floor(y / step);
        for (let x = 0; x < displayW; x += step) {
          const gx = Math.floor(x / step);
          let r = 0;
          let g = 0;
          let b = 0;
          let a = 0;

          if (sampleAverage) {
            let count = 0;
            const syEnd = Math.min(displayH, y + step);
            const sxEnd = Math.min(displayW, x + step);
            for (let sy = y; sy < syEnd; sy += 2) {
              for (let sx = x; sx < sxEnd; sx += 2) {
                const idx = (sy * displayW + sx) * 4;
                r += imageData[idx];
                g += imageData[idx + 1];
                b += imageData[idx + 2];
                a += imageData[idx + 3];
                count++;
              }
            }
            if (count > 0) {
              r /= count;
              g /= count;
              b /= count;
              a /= count;
            }
          } else {
            const idx = (Math.min(displayH - 1, y + (step >> 1)) * displayW + Math.min(displayW - 1, x + (step >> 1))) * 4;
            r = imageData[idx];
            g = imageData[idx + 1];
            b = imageData[idx + 2];
            a = imageData[idx + 3];
          }

          if (grayscale) {
            const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
            r = lum;
            g = lum;
            b = lum;
          }

          if (tintRgb && tintStrength > 0) {
            const k = Math.min(1, Math.max(0, tintStrength));
            r = r * (1 - k) + tintRgb[0] * k;
            g = g * (1 - k) + tintRgb[1] * k;
            b = b * (1 - k) + tintRgb[2] * k;
          }

          const alphaNorm = a / 255;
          if (isTransparentBg && alphaNorm < 0.14) continue;

          const lumNorm = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
          // Skip near-pure obsidian background cells when using opaque bg
          if (!isTransparentBg && lumNorm < 0.055) continue;

          // Subtle organic dropout in dimmer regions while keeping figure silhouette crisp
          const seed = hash2D(gx, gy);
          const dropChance = dropoutStrength * Math.max(0, 0.78 - lumNorm * 1.45);
          const drop = seed < dropChance;
          if (drop) continue;

          const px = x + step * 0.5;
          const py = y + step * 0.5;
          const distNorm = Math.min(1, Math.hypot(px - cx, py - cy) / maxDist);

          samples.push({
            x: px,
            y: py,
            r: Math.min(255, Math.round(r)),
            g: Math.min(255, Math.round(g)),
            b: Math.min(255, Math.round(b)),
            a: Math.min(1, alphaNorm * (isTransparentBg ? 0.94 : 0.48 + lumNorm * 0.72)),
            drop: false,
            seed,
            distNorm,
          });
        }
      }

      samplesRef.current = samples;
    };

    const drawFrame = (now: number) => {
      raf = requestAnimationFrame(drawFrame);
      if (!isVisible || isCancelled) return;
      if (minFrameMs > 0 && now - lastFrameTime < minFrameMs) return;
      const dt = lastFrameTime ? Math.min(0.05, (now - lastFrameTime) / 1000) : 0.016;
      lastFrameTime = now;

      const { w, h } = dimsRef.current;
      const samples = samplesRef.current;
      if (!samples.length) return;

      // Smooth radial golden assembly reveal once Section II enters view
      if (hasEnteredRef.current && revealRef.current < 1) {
        revealRef.current = Math.min(1, revealRef.current + dt * 0.78);
      } else if (prefersReduced) {
        revealRef.current = 1;
      }
      const reveal = revealRef.current;

      // Smooth pointer tracking & fade on leave
      const target = targetMouseRef.current;
      const anim = animMouseRef.current;
      if (anim.x < -1000 && target.x > -1000) {
        anim.x = target.x;
        anim.y = target.y;
      } else {
        anim.x += (target.x - anim.x) * followSpeed;
        anim.y += (target.y - anim.y) * followSpeed;
      }

      if (pointerInsideRef.current) {
        activityRef.current = Math.min(1, activityRef.current + 0.14);
      } else if (fadeOnLeave) {
        activityRef.current = Math.max(0, activityRef.current - fadeSpeed);
      }

      const active = interactive ? activityRef.current : 0;
      const mode = modeRef.current;
      const sec = now * 0.001;
      const step = Math.max(2, w < 460 ? Math.max(3, cellSize - 1) : cellSize);
      const baseSize = Math.max(1.1, step * dotScale);
      const half = baseSize * 0.5;
      const radSq = distortionRadius * distortionRadius;

      if (!backgroundColor || backgroundColor === "transparent") {
        ctx.clearRect(0, 0, w, h);
      } else {
        ctx.fillStyle = backgroundColor;
        ctx.fillRect(0, 0, w, h);
      }

      for (let i = 0; i < samples.length; i++) {
        const s = samples[i];
        // Radial reveal wave starting around Lord Shiva's golden halo
        const localReveal = Math.min(
          1,
          Math.max(0, (reveal * 1.45 - s.distNorm * 0.72) / 0.65)
        );
        if (localReveal <= 0.01) continue;

        let dx = 0;
        let dy = 0;

        // Subtle continuous living shimmer so Mahadev's sacred aura breathes forever
        const pulse = Math.sin(sec * 1.5 - s.distNorm * 4.2);
        const alphaShimmer = 0.88 + pulse * 0.12;

        if (!prefersReduced && jitterStrength > 0) {
          const jt = sec * jitterSpeed + s.seed * 24;
          dx += Math.sin(jt) * jitterStrength * 0.42;
          dy += Math.cos(jt * 1.13 + s.seed * 9) * jitterStrength * 0.42;
        }

        // Pull dots gently inward during initial assembly reveal
        if (localReveal < 1) {
          const spread = (1 - localReveal) * (1 - localReveal) * 28;
          dx += (s.seed - 0.5) * spread;
          dy += (Math.sin(s.seed * 19.3) * 0.5) * spread;
        }

        // Interactive pointer swirl / repel / attract distortion
        if (active > 0.005) {
          const mx = s.x - anim.x;
          const my = s.y - anim.y;
          const d2 = mx * mx + my * my;
          if (d2 < radSq && d2 > 0.01) {
            const d = Math.sqrt(d2);
            const falloff = (1 - d / distortionRadius);
            const force = falloff * falloff * distortionStrength * active * 2.2;
            const nx = mx / d;
            const ny = my / d;

            if (mode === "swirl") {
              const angle = falloff * 1.65 * active;
              const cosA = Math.cos(angle);
              const sinA = Math.sin(angle);
              const rx = mx * cosA - my * sinA - mx;
              const ry = mx * sinA + my * cosA - my;
              dx += rx * 0.42 + (-ny) * force * 0.85;
              dy += ry * 0.42 + nx * force * 0.85;
            } else if (mode === "repel") {
              dx += nx * force * 1.8;
              dy += ny * force * 1.8;
            } else {
              dx -= nx * force * 1.5;
              dy -= ny * force * 1.5;
            }
          }
        }

        const alpha = Math.min(1, s.a * localReveal * alphaShimmer);
        ctx.fillStyle = `rgba(${s.r},${s.g},${s.b},${alpha.toFixed(3)})`;

        if (shape === "circle") {
          ctx.beginPath();
          ctx.arc(s.x + dx, s.y + dy, half * (0.72 + 0.28 * localReveal), 0, Math.PI * 2);
          ctx.fill();
        } else {
          const sz = baseSize * (0.74 + 0.26 * localReveal);
          ctx.fillRect(s.x + dx - sz * 0.5, s.y + dy - sz * 0.5, sz, sz);
        }
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisible = entry?.isIntersecting ?? true;
        if (isVisible) {
          hasEnteredRef.current = true;
        }
      },
      { threshold: 0.08 }
    );
    observer.observe(canvas);

    const onResize = () => {
      if (responsive) computeSamples();
    };
    window.addEventListener("resize", onResize, { passive: true });

    img.onload = () => {
      if (isCancelled) return;
      computeSamples();
      lastFrameTime = performance.now();
      raf = requestAnimationFrame(drawFrame);
    };
    img.src = src;

    return () => {
      isCancelled = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, [
    src,
    width,
    height,
    cellSize,
    dotScale,
    shape,
    backgroundColor,
    grayscale,
    responsive,
    dropoutStrength,
    interactive,
    distortionStrength,
    distortionRadius,
    followSpeed,
    sampleAverage,
    tintColor,
    tintStrength,
    maxFps,
    objectFit,
    jitterStrength,
    jitterSpeed,
    fadeOnLeave,
    fadeSpeed,
  ]);

  const updatePointer = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    targetMouseRef.current = {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
    pointerInsideRef.current = true;
  };

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="Interactive golden pixelated portrait of Lord Shiva in Abhaya Mudra"
      onPointerMove={(e) => {
        if (!interactive) return;
        updatePointer(e.clientX, e.clientY);
      }}
      onPointerDown={(e) => {
        if (!interactive) return;
        updatePointer(e.clientX, e.clientY);
      }}
      onPointerLeave={() => {
        pointerInsideRef.current = false;
      }}
      className={`block h-full w-full touch-pan-y select-none ${className}`}
    />
  );
}
