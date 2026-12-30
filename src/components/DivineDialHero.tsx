"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ChevronLeft, ChevronRight, ArrowDown } from "lucide-react";
import { COPY, RELICS, type Locale } from "@/data/content";
import { EmberCanvas } from "./EmberCanvas";
import { CINEMA_EASE } from "./MotionPrimitives";

interface DivineDialHeroProps {
  locale: Locale;
  onNotifyClick: () => void;
}

const DIAL_SIZE = 520;
const DIAL_CENTER = DIAL_SIZE / 2;
const AUTO_ROTATE_MS = 4800;
const PROGRESS_RADIUS = 254;
const PROGRESS_CIRCUMFERENCE = round2(2 * Math.PI * PROGRESS_RADIUS);

function round2(n: number) {
  return Math.round(n * 100) / 100;
}

export function DivineDialHero({ locale, onNotifyClick }: DivineDialHeroProps) {
  const t = COPY[locale];
  const heroRef = useRef<HTMLElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [autoCycleKey, setAutoCycleKey] = useState(0);

  // Dial cumulative angle so turning always takes the smooth shortest arc
  const rawAngle = useMotionValue(0);
  const smoothDialAngle = useSpring(rawAngle, {
    stiffness: 46,
    damping: 18,
    mass: 1.45,
  });

  // Opposite counter-rotating inner sacred yantra ring
  const innerRingAngle = useTransform(smoothDialAngle, (v) => -v * 0.45);

  // Subtle 3D desktop pointer tilt & specular highlight tracking
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const smoothTiltX = useSpring(tiltX, { stiffness: 120, damping: 24 });
  const smoothTiltY = useSpring(tiltY, { stiffness: 120, damping: 24 });
  const lightAngle = useMotionValue(315);
  const smoothLightAngle = useSpring(lightAngle, { stiffness: 100, damping: 26 });
  const rimBackground = useTransform(
    smoothLightAngle,
    (deg) =>
      `conic-gradient(from ${deg}deg at 50% 50%, rgba(242,196,100,0.72) 0deg, rgba(217,164,65,0.22) 38deg, rgba(217,164,65,0.04) 115deg, rgba(217,164,65,0.06) 245deg, rgba(242,196,100,0.45) 330deg, rgba(242,196,100,0.72) 360deg)`
  );

  // Scroll-driven depth + Chakra rotation
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const dialScrollY = useTransform(scrollYProgress, [0, 1], [0, 28]);
  const dialScrollScale = useTransform(scrollYProgress, [0, 1], [1, 0.93]);
  const scrollSpin = useTransform(scrollYProgress, [0, 1], [0, 110]);
  const textScrollY = useTransform(scrollYProgress, [0, 1], [0, 52]);
  const bgOpacity = useTransform(scrollYProgress, [0, 0.85], [0.16, 0.03]);

  // Drag state
  const dragRef = useRef<{
    active: boolean;
    horizontalLocked: boolean;
    startX: number;
    startY: number;
    startAngle: number;
    pointerId: number;
  }>({
    active: false,
    horizontalLocked: false,
    startX: 0,
    startY: 0,
    startAngle: 0,
    pointerId: -1,
  });

  // Preload all 4 relic plates for instant switching & honor reduced motion
  useEffect(() => {
    RELICS.forEach((relic) => {
      const img = new window.Image();
      img.src = relic.image;
    });
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const selectRelic = useCallback(
    (nextIdx: number) => {
      const count = RELICS.length;
      const wrapped = ((nextIdx % count) + count) % count;
      const targetMod = -wrapped * 90;
      const current = rawAngle.get();
      let delta = ((targetMod - current) % 360 + 540) % 360 - 180;
      if (Math.abs(delta) > 179.9) delta = 180;
      rawAngle.set(current + delta);
      setActiveIndex(wrapped);
      setAutoCycleKey((k) => k + 1);
    },
    [rawAngle]
  );

  const stepRelic = useCallback(
    (dir: 1 | -1) => {
      setActiveIndex((prev) => {
        const next = (prev + dir + RELICS.length) % RELICS.length;
        rawAngle.set(rawAngle.get() - dir * 90);
        return next;
      });
      setAutoCycleKey((k) => k + 1);
    },
    [rawAngle]
  );

  // Gentle automatic slow rotation ("dhire scroll") cycling through all 4 sacred relics
  useEffect(() => {
    if (reducedMotion || isPaused || isDragging) return;
    const id = window.setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % RELICS.length;
        rawAngle.set(rawAngle.get() - 90);
        return next;
      });
      setAutoCycleKey((k) => k + 1);
    }, AUTO_ROTATE_MS);
    return () => window.clearInterval(id);
  }, [reducedMotion, isPaused, isDragging, autoCycleKey, rawAngle]);

  // Subtle auto-rotation only? Keep user in command — feels way more luxury & mechanical!
  const handleHeroPointerMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    tiltY.set(nx * 9);
    tiltX.set(-ny * 7);
    const deg = (Math.atan2(ny, nx) * 180) / Math.PI + 90;
    lightAngle.set(deg);
  };

  const handleHeroPointerLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
    lightAngle.set(315);
  };

  const handleDialPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    dragRef.current = {
      active: true,
      horizontalLocked: false,
      startX: e.clientX,
      startY: e.clientY,
      startAngle: rawAngle.get(),
      pointerId: e.pointerId,
    };
  };

  const handleDialPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.horizontalLocked) {
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
        d.horizontalLocked = true;
        setIsDragging(true);
        try {
          e.currentTarget.setPointerCapture(d.pointerId);
        } catch {
          // ignore if capture unavailable
        }
      } else if (Math.abs(dy) > 10) {
        // Yield immediately to vertical page scroll on mobile
        d.active = false;
        return;
      } else {
        return;
      }
    }
    rawAngle.set(d.startAngle + dx * 0.55);
  };

  const finishDrag = (e: PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active) return;
    const locked = d.horizontalLocked;
    d.active = false;
    d.horizontalLocked = false;
    setIsDragging(false);
    if (locked) {
      try {
        e.currentTarget.releasePointerCapture(d.pointerId);
      } catch {
        // ignore
      }
      const snapped = Math.round(rawAngle.get() / 90) * 90;
      rawAngle.set(snapped);
      const idx = ((-Math.round(snapped / 90)) % RELICS.length + RELICS.length) % RELICS.length;
      setActiveIndex(idx);
    }
  };

  const handleDialKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      stepRelic(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepRelic(-1);
    }
  };

  // Precomputed precision brass calibration dial ticks (deterministic rounded coords)
  const ticks = useMemo(() => {
    return Array.from({ length: 120 }, (_, i) => {
      const deg = i * 3;
      const rad = ((deg - 90) * Math.PI) / 180;
      const isMajor = i % 30 === 0;
      const isHour = i % 10 === 0;
      const isMid = i % 5 === 0;
      const outer = 247;
      const inner = isMajor ? 222 : isHour ? 228 : isMid ? 235 : 240;
      return {
        i,
        isMajor,
        isHour,
        x1: round2(DIAL_CENTER + outer * Math.cos(rad)),
        y1: round2(DIAL_CENTER + outer * Math.sin(rad)),
        x2: round2(DIAL_CENTER + inner * Math.cos(rad)),
        y2: round2(DIAL_CENTER + inner * Math.sin(rad)),
      };
    });
  }, []);

  const cardinalGlyphs = useMemo(
    () => [
      { idx: 0, glyph: "I", deg: 0 },
      { idx: 1, glyph: "II", deg: 90 },
      { idx: 2, glyph: "III", deg: 180 },
      { idx: 3, glyph: "IV", deg: 270 },
    ],
    []
  );

  const activeRelic = RELICS[activeIndex];
  const degreeDisplay = `${String(activeIndex * 90).padStart(3, "0")}°`;

  return (
    <section
      id="top"
      ref={heroRef}
      onPointerMove={handleHeroPointerMove}
      onPointerLeave={handleHeroPointerLeave}
      className="relative flex min-h-[100svh] w-full items-center overflow-hidden bg-[#060504] pb-8 pt-[72px] sm:pb-14 sm:pt-24 lg:pb-12 lg:pt-20"
    >
      {/* Layer 1: Tactile carved temple stone substrate */}
      <div
        aria-hidden="true"
        className="stone-surface pointer-events-none absolute inset-0 opacity-[0.22] mix-blend-lighten"
      />

      {/* Layer 2: Distant Maheshwar temple horizon veiled deeply in obsidian */}
      <motion.div
        aria-hidden="true"
        style={{ opacity: bgOpacity }}
        className="pointer-events-none absolute inset-0"
      >
        <img
          src="/images/status-narmada.jpg"
          alt=""
          className="h-full w-full object-cover object-center grayscale-[20%] contrast-110"
        />
      </motion.div>

      {/* Layer 3: Sculpted cinema chiaroscuro vignette + warm rim behind dial */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_72%_48%,rgba(217,164,65,0.14)_0%,rgba(6,5,4,0.82)_42%,#060504_76%)] lg:bg-[radial-gradient(circle_at_70%_50%,rgba(217,164,65,0.16)_0%,rgba(11,10,9,0.72)_36%,rgba(6,5,4,0.96)_68%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#0B0A09] via-[#0B0A09]/70 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#060504] to-transparent"
      />

      {/* Layer 4: Subtle drifting diya embers */}
      <EmberCanvas density="hero" className="absolute inset-0 h-full w-full opacity-80" />

      {/* Main Layout Grid */}
      <div className="relative z-10 mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-5 px-5 sm:gap-8 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:px-12">
        {/* LEFT COLUMN — Monumental Editorial Lockup */}
        <motion.div
          style={{ y: textScrollY }}
          className="order-2 flex flex-col items-center text-center lg:order-1 lg:col-span-6 lg:items-start lg:pr-6 lg:text-left"
        >
          {/* Eyebrow */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.15, ease: CINEMA_EASE }}
            className="mb-2.5 flex items-center gap-3 sm:mb-5"
          >
            <span aria-hidden="true" className="hidden h-px w-8 bg-[#D9A441]/70 lg:block" />
            <p
              className={`text-[#B8A68A] ${
                locale === "hi"
                  ? "font-devanagari text-sm tracking-[0.06em] sm:text-base"
                  : "font-ui text-[10px] font-light uppercase tracking-[0.34em] sm:text-[11px]"
              }`}
            >
              {t.hero.eyebrow}
            </p>
          </motion.div>

          {/* Monumental Title — guaranteed crisp 1 line even on 360px phones */}
          <motion.h1
            initial={{ opacity: 0, y: 18, letterSpacing: "0.28em" }}
            animate={{ opacity: 1, y: 0, letterSpacing: locale === "hi" ? "0.06em" : "0.18em" }}
            transition={{ duration: 1.0, delay: 0.28, ease: CINEMA_EASE }}
            className={`whitespace-nowrap text-[#EDE6DA] drop-shadow-[0_10px_40px_rgba(0,0,0,0.85)] ${
              locale === "hi"
                ? "font-devanagari text-[clamp(3.1rem,11vw,6.1rem)] font-normal leading-[1.08]"
                : "font-cinzel text-[clamp(1.92rem,4.55vw,4.35rem)] font-medium leading-[1.05]"
            }`}
          >
            {t.hero.title}
          </motion.h1>

          {/* Sacred Devanagari / Secondary Wordmark */}
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.45, ease: CINEMA_EASE }}
            className={`mt-1.5 text-[#D9A441] sm:mt-3 ${
              locale === "hi"
                ? "font-cinzel text-sm tracking-[0.38em] sm:text-base"
                : "font-devanagari text-xl tracking-[0.08em] sm:text-3xl lg:text-[2.15rem]"
            }`}
          >
            {t.hero.devanagari}
          </motion.p>

          {/* Gold architectural divider */}
          <motion.div
            aria-hidden="true"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.9, delay: 0.56, ease: CINEMA_EASE }}
            className="my-3 h-px w-16 origin-center bg-gradient-to-r from-transparent via-[#D9A441] to-transparent sm:my-5 sm:w-20 lg:my-6 lg:w-28 lg:origin-left lg:from-[#D9A441] lg:via-[#D9A441]/70 lg:to-transparent"
          />

          {/* Tagline */}
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.64, ease: CINEMA_EASE }}
            className={`max-w-[30rem] text-[#EDE6DA]/92 ${
              locale === "hi"
                ? "font-devanagari text-base leading-[1.65] sm:text-xl"
                : "font-serif-editorial text-lg font-light italic leading-[1.4] sm:text-2xl lg:text-[1.68rem]"
            }`}
          >
            {t.hero.tagline}
          </motion.p>

          {/* Meta status */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.78, ease: CINEMA_EASE }}
            className={`mt-2.5 text-[#B8A68A] sm:mt-4 ${
              locale === "hi"
                ? "font-devanagari text-[11px] tracking-[0.06em] sm:text-sm"
                : "font-ui text-[9px] font-light uppercase tracking-[0.16em] sm:text-[11px] sm:tracking-[0.26em]"
            }`}
          >
            {t.hero.meta}
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.9, ease: CINEMA_EASE }}
            className="mt-5 flex flex-wrap items-center justify-center gap-3 sm:mt-8 sm:gap-4 lg:mt-9 lg:justify-start"
          >
            <button
              type="button"
              onClick={onNotifyClick}
              className={`cursor-pointer bg-[#D9A441] px-5 py-3 text-[#0B0A09] shadow-[0_14px_40px_rgba(217,164,65,0.2)] transition-all duration-300 hover:bg-[#F2C464] hover:shadow-[0_18px_48px_rgba(217,164,65,0.3)] active:scale-[0.98] sm:px-7 sm:py-3.5 ${
                locale === "hi"
                  ? "font-devanagari text-sm font-normal tracking-[0.05em]"
                  : "font-ui text-[10px] font-semibold uppercase tracking-[0.22em] sm:text-[11px] sm:tracking-[0.24em]"
              }`}
            >
              {t.notifyCta}
            </button>

            <a
              href="#prologue"
              className={`group inline-flex items-center gap-2 border border-[#D9A441]/30 px-4 py-3 text-[#EDE6DA] transition-all duration-300 hover:border-[#D9A441]/80 hover:text-[#D9A441] sm:gap-2.5 sm:px-6 sm:py-3.5 ${
                locale === "hi"
                  ? "font-devanagari text-sm tracking-[0.04em]"
                  : "font-ui text-[10px] font-light uppercase tracking-[0.18em] sm:text-[11px] sm:tracking-[0.22em]"
              }`}
            >
              <span>{t.hero.explore}</span>
              <ArrowDown className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
            </a>
          </motion.div>
        </motion.div>

        {/* RIGHT COLUMN — Interactive Turning Divine Relic Dial (Aperture / Ranger 35 homage) */}
        <motion.div
          style={{ y: dialScrollY, scale: dialScrollScale }}
          className="order-1 flex flex-col items-center lg:order-2 lg:col-span-6"
        >
          {/* Instrument header bar */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.25, ease: CINEMA_EASE }}
            className="mb-2.5 flex w-full max-w-[270px] items-center justify-between text-[#B8A68A] sm:mb-3 sm:max-w-[420px] lg:mb-4 lg:max-w-[460px]"
          >
            <span
              className={`text-[10px] text-[#B8A68A]/85 ${
                locale === "hi"
                  ? "font-devanagari text-xs tracking-[0.06em]"
                  : "font-ui font-light uppercase tracking-[0.26em]"
              }`}
            >
              {t.hero.dialCaption}
            </span>
            <span className="font-cinzel text-[11px] tracking-[0.2em] text-[#D9A441]">
              {activeRelic.indexLabel} / IV · {degreeDisplay}
            </span>
          </motion.div>

          {/* 3D Perspective Stage */}
          <motion.div
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.15, delay: 0.1, ease: CINEMA_EASE }}
            className="relative"
            style={{ perspective: 1100 }}
          >
            {/* Outer warm ambient glow halo */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-[112%] w-[112%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(217,164,65,0.18)_0%,rgba(217,164,65,0.05)_42%,transparent_68%)]"
            />

            {/* Top fixed brass index indicator triangle (like a camera shutter/aperture dial mark) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-2.5 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center sm:-top-3"
            >
              <div className="h-0 w-0 border-x-[6px] border-t-[9px] border-x-transparent border-t-[#F2C464] drop-shadow-[0_0_10px_rgba(242,196,100,0.6)]" />
              <div className="mt-0.5 h-3 w-px bg-[#F2C464]/80" />
            </div>

            {/* Interactive Dial Disk */}
            <motion.div
              role="region"
              tabIndex={0}
              aria-label="Sacred Relic Turning Dial. Automatically cycles through relics; use left and right arrow keys or drag horizontally to rotate."
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
              onFocus={() => setIsPaused(true)}
              onBlur={() => setIsPaused(false)}
              onKeyDown={handleDialKeyDown}
              onPointerDown={handleDialPointerDown}
              onPointerMove={handleDialPointerMove}
              onPointerUp={finishDrag}
              onPointerCancel={finishDrag}
              style={{
                rotateX: smoothTiltX,
                rotateY: smoothTiltY,
                transformStyle: "preserve-3d",
                touchAction: "pan-y",
              }}
              className={`relative h-[246px] w-[246px] select-none rounded-full focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D9A441] sm:h-[400px] sm:w-[400px] lg:h-[460px] lg:w-[460px] xl:h-[504px] xl:w-[504px] ${
                isDragging ? "cursor-grabbing" : "cursor-grab"
              }`}
            >
              {/* Delicate sweeping outer gold auto-rotation progress ring */}
              {!reducedMotion && (
                <svg
                  viewBox={`0 0 ${DIAL_SIZE} ${DIAL_SIZE}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-[6px] h-[calc(100%+12px)] w-[calc(100%+12px)] -rotate-90"
                >
                  <circle
                    cx={DIAL_CENTER}
                    cy={DIAL_CENTER}
                    r={PROGRESS_RADIUS}
                    fill="none"
                    stroke="rgba(217,164,65,0.08)"
                    strokeWidth="1"
                  />
                  {!isPaused && !isDragging && (
                    <motion.circle
                      key={`progress-${activeIndex}-${autoCycleKey}`}
                      cx={DIAL_CENTER}
                      cy={DIAL_CENTER}
                      r={PROGRESS_RADIUS}
                      fill="none"
                      stroke="rgba(242,196,100,0.68)"
                      strokeWidth="1.25"
                      strokeLinecap="round"
                      strokeDasharray={PROGRESS_CIRCUMFERENCE}
                      initial={{ strokeDashoffset: PROGRESS_CIRCUMFERENCE }}
                      animate={{ strokeDashoffset: 0 }}
                      transition={{ duration: AUTO_ROTATE_MS / 1000, ease: "linear" }}
                    />
                  )}
                </svg>
              )}
              {/* Specular conic brass bezel ring tracking mouse light */}
              <motion.div
                aria-hidden="true"
                style={{ background: rimBackground }}
                className="pointer-events-none absolute inset-0 rounded-full p-[1.5px] opacity-85"
              >
                <div className="h-full w-full rounded-full bg-[#090806]" />
              </motion.div>

              {/* Recessed machined obsidian bezel ring */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[3px] rounded-full bg-[radial-gradient(circle_at_center,#000000_58%,#13100C_76%,#0A0907_92%,#1F1911_100%)] shadow-[inset_0_0_55px_rgba(0,0,0,0.96),0_35px_90px_rgba(0,0,0,0.85)]"
              />

              {/* Rotating outer precision tick ring SVG */}
              <motion.svg
                viewBox={`0 0 ${DIAL_SIZE} ${DIAL_SIZE}`}
                aria-hidden="true"
                style={{ rotate: smoothDialAngle }}
                className="pointer-events-none absolute inset-0 h-full w-full will-change-transform"
              >
                {/* Thin brass calibration track rings */}
                <circle
                  cx={DIAL_CENTER}
                  cy={DIAL_CENTER}
                  r="247"
                  fill="none"
                  stroke="rgba(217,164,65,0.22)"
                  strokeWidth="0.75"
                />
                <circle
                  cx={DIAL_CENTER}
                  cy={DIAL_CENTER}
                  r="221"
                  fill="none"
                  stroke="rgba(217,164,65,0.18)"
                  strokeWidth="0.75"
                />
                <circle
                  cx={DIAL_CENTER}
                  cy={DIAL_CENTER}
                  r="196"
                  fill="none"
                  stroke="rgba(217,164,65,0.12)"
                  strokeWidth="0.6"
                  strokeDasharray="2 7"
                />

                {/* 120 precision degree ticks */}
                {ticks.map((tk) => (
                  <line
                    key={tk.i}
                    x1={tk.x1}
                    y1={tk.y1}
                    x2={tk.x2}
                    y2={tk.y2}
                    stroke={
                      tk.isMajor
                        ? "#F2C464"
                        : tk.isHour
                          ? "rgba(217,164,65,0.72)"
                          : "rgba(184,166,138,0.34)"
                    }
                    strokeWidth={tk.isMajor ? 2.1 : tk.isHour ? 1.25 : 0.7}
                  />
                ))}

                {/* Cardinal Roman numeral markers rotating with the bezel */}
                {cardinalGlyphs.map(({ idx, glyph, deg }) => {
                  const isActive = activeIndex === idx;
                  return (
                    <g key={glyph} transform={`rotate(${deg} ${DIAL_CENTER} ${DIAL_CENTER})`}>
                      <circle
                        cx={DIAL_CENTER}
                        cy={48}
                        r={isActive ? 4 : 2.3}
                        fill={isActive ? "#F2C464" : "rgba(217,164,65,0.45)"}
                      />
                      <text
                        x={DIAL_CENTER}
                        y={67}
                        textAnchor="middle"
                        fill={isActive ? "#EDE6DA" : "rgba(184,166,138,0.24)"}
                        fontSize="12"
                        letterSpacing="2"
                        style={{ fontFamily: "var(--font-cinzel), serif" }}
                      >
                        {glyph}
                      </text>
                    </g>
                  );
                })}
              </motion.svg>

              {/* Counter-rotating ultra-fine sacred yantra geometric ring */}
              <motion.svg
                viewBox="0 0 400 400"
                aria-hidden="true"
                style={{ rotate: innerRingAngle }}
                className="pointer-events-none absolute inset-[12%] h-[76%] w-[76%] opacity-35 will-change-transform"
              >
                <circle
                  cx="200"
                  cy="200"
                  r="192"
                  fill="none"
                  stroke="#D9A441"
                  strokeWidth="0.6"
                  strokeDasharray="1 5"
                />
                <polygon
                  points="200,24 352,288 48,288"
                  fill="none"
                  stroke="rgba(217,164,65,0.32)"
                  strokeWidth="0.6"
                />
                <polygon
                  points="200,376 48,112 352,112"
                  fill="none"
                  stroke="rgba(217,164,65,0.32)"
                  strokeWidth="0.6"
                />
              </motion.svg>

              {/* Pure #000000 inner recessed chamber holding the photorealistic studio relic */}
              <div className="pointer-events-none absolute inset-[13.5%] overflow-hidden rounded-full bg-[#000000] shadow-[inset_0_0_40px_rgba(0,0,0,1),0_0_0_1px_rgba(217,164,65,0.22)]">
                {/* Warm internal spotlight backglow tailored per relic */}
                <div
                  aria-hidden="true"
                  className={`absolute inset-0 transition-opacity duration-700 ${
                    activeRelic.isFlame
                      ? "bg-[radial-gradient(circle_at_50%_40%,rgba(242,175,65,0.22)_0%,transparent_58%)]"
                      : activeRelic.id === "chakra"
                        ? "bg-[radial-gradient(circle_at_center,rgba(242,188,75,0.2)_0%,transparent_55%)]"
                        : "bg-[radial-gradient(circle_at_45%_42%,rgba(217,164,65,0.14)_0%,transparent_60%)]"
                  }`}
                />

                {/* Active Relic Photograph */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeRelic.id}
                    initial={{ opacity: 0, scale: 0.84, rotate: -14 }}
                    animate={{ opacity: 1, scale: activeRelic.scale ?? 0.92, rotate: 0 }}
                    exit={{ opacity: 0, scale: 0.9, rotate: 14 }}
                    transition={{ duration: 0.65, ease: CINEMA_EASE }}
                    className="relative flex h-full w-full items-center justify-center"
                  >
                    {activeRelic.rotateContinuously ? (
                      <motion.div
                        style={{ rotate: scrollSpin }}
                        className="flex h-full w-full items-center justify-center will-change-transform"
                      >
                        <img
                          src={activeRelic.image}
                          alt={activeRelic.name[locale]}
                          draggable={false}
                          className="relic-feather h-full w-full animate-slow-spin object-contain"
                        />
                      </motion.div>
                    ) : (
                      <>
                        {activeRelic.isFlame && (
                          <div
                            aria-hidden="true"
                            className="animate-flame-breath pointer-events-none absolute left-1/2 top-[34%] h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(255,198,90,0.42)_0%,rgba(217,128,32,0.12)_48%,transparent_72%)]"
                          />
                        )}
                        <img
                          src={activeRelic.image}
                          alt={activeRelic.name[locale]}
                          draggable={false}
                          className="relic-feather h-full w-full object-contain"
                        />
                      </>
                    )}
                  </motion.div>
                </AnimatePresence>

                {/* Optical glass curvature rim (subtle camera-aperture luxury cue) */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_22%,rgba(255,244,218,0.06)_0%,transparent_34%),radial-gradient(circle_at_center,transparent_64%,rgba(0,0,0,0.88)_100%)]"
                />
              </div>

              {/* Left / Right tactile dial turn chevrons (desktop & mobile friendly) */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  stepRelic(-1);
                }}
                onPointerDown={(e) => e.stopPropagation()}
                aria-label="Previous relic"
                className="group absolute -left-3 top-1/2 z-30 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#D9A441]/30 bg-[#0B0A09]/85 text-[#D9A441] backdrop-blur-sm transition-all duration-300 hover:border-[#D9A441] hover:bg-[#D9A441]/15 sm:-left-5 sm:h-11 sm:w-11"
              >
                <ChevronLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5 sm:h-5 sm:w-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  stepRelic(1);
                }}
                onPointerDown={(e) => e.stopPropagation()}
                aria-label="Next relic"
                className="group absolute -right-3 top-1/2 z-30 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#D9A441]/30 bg-[#0B0A09]/85 text-[#D9A441] backdrop-blur-sm transition-all duration-300 hover:border-[#D9A441] hover:bg-[#D9A441]/15 sm:-right-5 sm:h-11 sm:w-11"
              >
                <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 sm:h-5 sm:w-5" />
              </button>
            </motion.div>
          </motion.div>

          {/* Active Relic Readout Plate */}
          <div className="mt-3 min-h-[56px] w-full max-w-[440px] text-center sm:mt-5 sm:min-h-[76px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeRelic.id}-${locale}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.42, ease: CINEMA_EASE }}
              >
                <div className="flex flex-wrap items-baseline justify-center gap-x-2.5 gap-y-0.5 sm:gap-x-3">
                  <span
                    className={`text-[#EDE6DA] ${
                      locale === "hi"
                        ? "font-devanagari text-lg tracking-[0.04em] sm:text-xl"
                        : "font-cinzel text-sm tracking-[0.16em] sm:text-lg sm:tracking-[0.18em]"
                    }`}
                  >
                    {activeRelic.name[locale]}
                  </span>
                  {locale === "en" && (
                    <span className="font-devanagari text-sm text-[#D9A441] sm:text-base">
                      {activeRelic.devanagari}
                    </span>
                  )}
                </div>
                <p
                  className={`mt-1 text-[13px] text-[#B8A68A] sm:mt-1.5 sm:text-[15px] ${
                    locale === "hi"
                      ? "font-devanagari leading-[1.55] sm:leading-[1.65]"
                      : "font-serif-editorial italic leading-[1.38] sm:leading-[1.45]"
                  }`}
                >
                  {activeRelic.lore[locale]}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* 4-Artifact Dial Index Selector */}
          <div
            role="tablist"
            aria-label="Select divine relic"
            className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5 sm:mt-4 sm:gap-3"
          >
            {RELICS.map((relic, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={relic.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => selectRelic(idx)}
                  className={`relative cursor-pointer px-3 py-1.5 transition-all duration-300 ${
                    selected
                      ? "text-[#EDE6DA]"
                      : "text-[#B8A68A]/70 hover:text-[#D9A441]"
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <span className="font-cinzel text-[10px] tracking-[0.18em] text-[#D9A441]">
                      {relic.indexLabel}
                    </span>
                    <span className="font-devanagari text-xs tracking-[0.03em] sm:text-[13px]">
                      {relic.devanagari.split(" ").pop()}
                    </span>
                  </span>
                  {selected && (
                    <motion.span
                      layoutId="activeRelicUnderline"
                      transition={{ type: "spring", stiffness: 280, damping: 28 }}
                      className="absolute inset-x-2 bottom-0 h-px bg-[#D9A441]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
