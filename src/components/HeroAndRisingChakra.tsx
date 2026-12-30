"use client";

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
} from "react";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowDown } from "lucide-react";
import { COPY, type Locale } from "@/data/content";
import { EmberCanvas } from "./EmberCanvas";
import { ChakraSparkRing } from "./ChakraSparkRing";
import { CINEMA_EASE, GoldRule, RevealText } from "./MotionPrimitives";

interface HeroAndRisingChakraProps {
  locale: Locale;
  onNotifyClick: () => void;
}

interface ChakraCoords {
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  startSize: number;
  targetSize: number;
  ready: boolean;
}

function round2(n: number) {
  return Math.round(n * 100) / 100;
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function HeroAndRisingChakra({
  locale,
  onNotifyClick,
}: HeroAndRisingChakraProps) {
  const t = COPY[locale];
  const isHi = locale === "hi";
  const journeyRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const kingRef = useRef<HTMLElement | null>(null);
  const originRef = useRef<HTMLDivElement | null>(null);
  const bezelSocketRef = useRef<HTMLDivElement | null>(null);

  const [coords, setCoords] = useState<ChakraCoords>({
    startX: 720,
    startY: 320,
    targetX: 360,
    targetY: 1320,
    startSize: 280,
    targetSize: 380,
    ready: false,
  });

  // Measure exact wrapper-local start (Hero Sahasra-Chakra Mandala center) & target (Section I gold bezel center)
  useIsomorphicLayoutEffect(() => {
    const measure = () => {
      const journey = journeyRef.current;
      const origin = originRef.current;
      const socket = bezelSocketRef.current;
      if (!journey || !origin || !socket) return;

      const jRect = journey.getBoundingClientRect();
      const oRect = origin.getBoundingClientRect();
      const sRect = socket.getBoundingClientRect();

      setCoords({
        startX: oRect.left - jRect.left + oRect.width / 2,
        startY: oRect.top - jRect.top + oRect.height / 2,
        targetX: sRect.left - jRect.left + sRect.width / 2,
        targetY: sRect.top - jRect.top + sRect.height / 2,
        startSize: Math.max(150, oRect.width),
        targetSize: Math.max(180, sRect.width),
        ready: true,
      });
    };

    measure();
    const ro = new ResizeObserver(() => measure());
    if (journeyRef.current) ro.observe(journeyRef.current);
    window.addEventListener("resize", measure, { passive: true });
    const tId = window.setTimeout(measure, 300);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      window.clearTimeout(tId);
    };
  }, [locale]);

  // Subtle GPU-only desktop parallax over the Mahishmati dawn horizon
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 65, damping: 24 });
  const smy = useSpring(my, { stiffness: 65, damping: 24 });

  const handleHeroPointerMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - rect.left) / rect.width - 0.5) * -12);
    my.set(((e.clientY - rect.top) / rect.height - 0.5) * -8);
  };
  const handleHeroPointerLeave = () => {
    mx.set(0);
    my.set(0);
  };

  // Continuous unclipped scroll handoff: Hero Sahasra-Chakra Mandala -> Section I calibration bezel
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const heroBgScale = useTransform(heroScroll, [0, 1], [1.0, 1.07]);
  const heroBgY = useTransform(heroScroll, [0, 1], [0, 44]);
  const heroBgOpacity = useTransform(heroScroll, [0, 0.72, 1], [1, 0.55, 0.14]);
  const mandalaScale = useTransform(heroScroll, [0, 0.65], [1.0, 1.38]);
  const mandalaOpacity = useTransform(heroScroll, [0, 0.52], [1, 0]);
  const heroTextOpacity = useTransform(heroScroll, [0, 0.38], [1, 0]);
  const heroTextY = useTransform(heroScroll, [0, 0.38], [0, -22]);

  const halfTarget = coords.targetSize / 2;
  const midX = coords.startX + (coords.targetX - coords.startX) * 0.45;
  const midY = coords.startY + (coords.targetY - coords.startY) * 0.46;
  const initialScale = coords.startSize / coords.targetSize;

  // Single Sudarshan Chakra glides smoothly out of the Hero mandala straight into Section I's bezel!
  const chakraLeftX = useTransform(
    heroScroll,
    [0, 0.14, 0.54, 0.9, 1],
    [
      coords.startX - halfTarget,
      coords.startX - halfTarget,
      midX - halfTarget,
      coords.targetX - halfTarget,
      coords.targetX - halfTarget,
    ]
  );
  const chakraTopY = useTransform(
    heroScroll,
    [0, 0.14, 0.54, 0.9, 1],
    [
      coords.startY - halfTarget,
      coords.startY + 12 - halfTarget,
      midY - halfTarget,
      coords.targetY - halfTarget,
      coords.targetY - halfTarget,
    ]
  );
  const chakraScale = useTransform(
    heroScroll,
    [0, 0.42, 0.9, 1],
    [initialScale, (initialScale + 1.0) * 0.54, 1.0, 1.0]
  );
  const chakraRotate = useTransform(heroScroll, [0, 1], [0, 180]);
  const chakraGlowOpacity = useTransform(heroScroll, [0, 0.45, 0.95], [0.82, 0.55, 0.24]);

  // Extra gentle scroll rotation boost once seated inside Section I
  const { scrollYProgress: kingScroll } = useScroll({
    target: kingRef,
    offset: ["start end", "end start"],
  });
  const kingChakraRotate = useTransform(kingScroll, [0, 1], [-18, 126]);
  const kingChakraScale = useTransform(kingScroll, [0, 0.45, 1], [0.97, 1.0, 0.98]);

  // Precision 72-tick antique-gold astrolabe ticks (shared math for both Hero mandala & Section I bezel)
  const ticks = useMemo(() => {
    return Array.from({ length: 72 }, (_, i) => {
      const deg = i * 5;
      const rad = ((deg - 90) * Math.PI) / 180;
      const isMajor = i % 6 === 0;
      const outer = 246;
      const inner = isMajor ? 228 : 237;
      return {
        i,
        isMajor,
        x1: round2(250 + outer * Math.cos(rad)),
        y1: round2(250 + outer * Math.sin(rad)),
        x2: round2(250 + inner * Math.cos(rad)),
        y2: round2(250 + inner * Math.sin(rad)),
      };
    });
  }, []);

  // 24 sacred lotus-blade spokes symbolizing the thousand arms / spokes of Dharma
  const spokes = useMemo(() => {
    return Array.from({ length: 24 }, (_, i) => {
      const angle = i * 15;
      return { i, angle, isMajor: i % 2 === 0 };
    });
  }, []);

  // 12 cardinal astrolabe diamonds around outer Hero ring
  const diamonds = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => {
      const rad = ((i * 30 - 90) * Math.PI) / 180;
      return {
        i,
        cx: round2(250 + 236 * Math.cos(rad)),
        cy: round2(250 + 236 * Math.sin(rad)),
        deg: i * 30,
      };
    });
  }, []);

  const eyebrowFont = isHi
    ? "font-devanagari text-sm tracking-[0.06em]"
    : "font-ui text-[11px] font-medium uppercase tracking-[0.28em]";
  const headingFont = isHi
    ? "font-devanagari font-normal leading-[1.22]"
    : "font-cinzel font-normal uppercase tracking-[0.06em] leading-[1.15]";
  const bodyFont = isHi
    ? "font-devanagari text-[1.06rem] leading-[1.9] sm:text-[1.14rem]"
    : "font-serif-editorial text-[1.18rem] font-light leading-[1.68] sm:text-[1.32rem]";
  const metaFont = isHi
    ? "font-devanagari text-xs tracking-[0.06em] sm:text-[13px]"
    : "font-ui text-[10px] font-light uppercase tracking-[0.24em] sm:text-[11px]";

  return (
    <div ref={journeyRef} className="relative w-full overflow-x-clip bg-[#0B0A09]">
      {/* ================================================================
          SINGLE UNCLIPPED SUDARSHAN CHAKRA (HERO MANDALA -> SECTION I BEZEL)
          Pure GPU transform/opacity — zero SVG filters, zero rotating blurs!
         ================================================================ */}
      {coords.ready && (
        <motion.div
          style={{
            width: coords.targetSize,
            height: coords.targetSize,
            left: 0,
            top: 0,
            x: chakraLeftX,
            y: chakraTopY,
            scale: chakraScale,
          }}
          className="pointer-events-none absolute z-[25] flex items-center justify-center will-change-transform"
        >
          {/* Static ambient golden dawn halo (zero per-frame drop-shadow cost) */}
          <motion.div
            aria-hidden="true"
            style={{ opacity: chakraGlowOpacity }}
            className="pointer-events-none absolute inset-[-22%] rounded-full bg-[radial-gradient(circle,rgba(255,214,122,0.34)_0%,rgba(217,164,65,0.12)_42%,transparent_72%)] will-change-[opacity]"
          />

          {/* Theatrical one-time mount convergence: outside -> inside (decoupled from scroll transform) */}
          <motion.div
            initial={{ opacity: 0, scale: 1.92, rotate: 68 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 1.65, delay: 0.12, ease: CINEMA_EASE }}
            className="flex h-full w-full items-center justify-center will-change-transform"
          >
            <motion.div
              style={{ rotate: kingChakraRotate }}
              className="flex h-full w-full items-center justify-center will-change-transform"
            >
              <div className="h-full w-full animate-slow-spin will-change-transform">
                <motion.img
                  src="/images/weapon-chakra.webp"
                  alt="Sudarshan Chakra — the sacred discus of Shri Vishnu"
                  style={{ rotate: chakraRotate }}
                  className="h-full w-full object-contain will-change-transform"
                />
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      )}

      {/* ================================================================
          SECTION 0 — MAHISHMATI DAWN & THE SAHASRA-CHAKRA MANDALA
          Pure 60fps prestige title-sequence — zero people, zero lag!
         ================================================================ */}
      <section
        id="top"
        ref={heroRef}
        onPointerMove={handleHeroPointerMove}
        onPointerLeave={handleHeroPointerLeave}
        className="relative flex min-h-[100svh] w-full flex-col justify-end overflow-x-clip bg-[#060504]"
      >
        {/* Symmetrical Mahishmati sandstone ghats & Narmada golden sunrise plate */}
        <motion.div
          style={{ scale: heroBgScale, y: heroBgY, opacity: heroBgOpacity, x: smx }}
          className="pointer-events-none absolute inset-0 z-[5] overflow-hidden will-change-transform"
        >
          <motion.div
            initial={{ scale: 1.07 }}
            animate={{ scale: 1.0 }}
            transition={{ duration: 2.8, ease: CINEMA_EASE }}
            style={{ y: smy }}
            className="relative h-full w-full will-change-transform"
          >
            <img
              src="/images/hero-mahishmati-dawn.jpg"
              alt="Ancient temple spires and glowing ghats of Mahishmati overlooking the misty golden Narmada river at sunrise"
              decoding="async"
              fetchPriority="high"
              className="h-full w-full object-cover object-[center_42%]"
            />

            {/* Soft breathing golden sunrise glow right behind the celestial mandala */}
            <motion.div
              aria-hidden="true"
              animate={{ opacity: [0.36, 0.58, 0.36], scale: [1, 1.06, 1] }}
              transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute left-1/2 top-[38%] h-[62vw] w-[62vw] max-h-[680px] max-w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full will-change-transform"
              style={{
                background:
                  "radial-gradient(circle, rgba(255,216,126,0.28) 0%, rgba(217,154,56,0.12) 40%, transparent 72%)",
              }}
            />

            {/* Subtle top obsidian vignette for crisp Header contrast */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#060504]/90 to-transparent"
            />
          </motion.div>
        </motion.div>

        {/* ANIMATED CELESTIAL ASTROLABE — draws itself smoothly on first load above the Narmada! */}
        <motion.div
          aria-hidden="true"
          style={{ scale: mandalaScale, opacity: mandalaOpacity }}
          className="pointer-events-none absolute inset-x-0 top-[14svh] z-[12] flex items-center justify-center sm:top-[13svh] lg:top-[10svh] will-change-transform"
        >
          <div className="relative flex h-[300px] w-[300px] items-center justify-center sm:h-[410px] sm:w-[410px] lg:h-[470px] lg:w-[470px] xl:h-[510px] xl:w-[510px]">
            {/* Ring 1: Outer precision astrolabe ring converging smoothly inward */}
            <motion.svg
              viewBox="0 0 500 500"
              initial={{ opacity: 0, rotate: 28, scale: 1.24 }}
              animate={{ opacity: 0.9, rotate: 0, scale: 1 }}
              transition={{ duration: 1.7, delay: 0.08, ease: CINEMA_EASE }}
              className="pointer-events-none absolute inset-0 h-full w-full will-change-transform"
            >
              <g className="origin-center animate-slow-spin">
                <motion.circle
                  cx="250"
                  cy="250"
                  r="246"
                  fill="none"
                  stroke="rgba(217,164,65,0.42)"
                  strokeWidth="0.9"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.5, delay: 0.15, ease: CINEMA_EASE }}
                />
                <motion.circle
                  cx="250"
                  cy="250"
                  r="224"
                  fill="none"
                  stroke="rgba(217,164,65,0.22)"
                  strokeWidth="0.65"
                  strokeDasharray="3 8"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 1.2, delay: 0.55 }}
                />
                {ticks.map((tk) => (
                  <line
                    key={tk.i}
                    x1={tk.x1}
                    y1={tk.y1}
                    x2={tk.x2}
                    y2={tk.y2}
                    stroke={tk.isMajor ? "#F2C464" : "rgba(184,166,138,0.34)"}
                    strokeWidth={tk.isMajor ? 1.5 : 0.65}
                  />
                ))}
                {diamonds.map((dm) => (
                  <rect
                    key={dm.i}
                    x={dm.cx - 2.6}
                    y={dm.cy - 2.6}
                    width="5.2"
                    height="5.2"
                    fill="#F2C464"
                    fillOpacity="0.82"
                    transform={`rotate(${dm.deg + 45} ${dm.cx} ${dm.cy})`}
                  />
                ))}
              </g>
            </motion.svg>

            {/* Ring 2: 24 sacred lotus-blade spokes sweeping inward & counter-rotating forever */}
            <motion.svg
              viewBox="0 0 500 500"
              initial={{ opacity: 0, scale: 1.38, rotate: -34 }}
              animate={{ opacity: 0.72, scale: 1, rotate: 0 }}
              transition={{ duration: 1.85, delay: 0.18, ease: CINEMA_EASE }}
              className="pointer-events-none absolute inset-[6%] h-[88%] w-[88%] will-change-transform"
            >
              <g className="origin-center animate-slow-spin-reverse">
                <defs>
                  <linearGradient id="spokeGold" x1="0%" y1="100%" x2="0%" y2="0%">
                    <stop offset="0%" stopColor="#D9A441" stopOpacity="0" />
                    <stop offset="45%" stopColor="#D9A441" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#F2C464" stopOpacity="0.82" />
                  </linearGradient>
                </defs>
                {spokes.map((sp) => (
                  <polygon
                    key={sp.i}
                    points={
                      sp.isMajor
                        ? "250,250 245,92 250,22 255,92"
                        : "250,250 248,118 250,58 252,118"
                    }
                    fill="url(#spokeGold)"
                    fillOpacity={sp.isMajor ? 0.55 : 0.32}
                    transform={`rotate(${sp.angle} 250 250)`}
                  />
                ))}
                <circle
                  cx="250"
                  cy="250"
                  r="176"
                  fill="none"
                  stroke="rgba(242,196,100,0.34)"
                  strokeWidth="0.7"
                />
              </g>
            </motion.svg>

            {/* Ring 3: Delicate inner golden hairline arc converging right around the Chakra */}
            <motion.svg
              viewBox="0 0 500 500"
              initial={{ opacity: 0, scale: 1.28 }}
              animate={{ opacity: 0.8, scale: 1 }}
              transition={{ duration: 1.5, delay: 0.28, ease: CINEMA_EASE }}
              className="pointer-events-none absolute inset-[14%] h-[72%] w-[72%] will-change-transform"
            >
              <motion.circle
                cx="250"
                cy="250"
                r="236"
                fill="none"
                stroke="#F2C464"
                strokeWidth="0.9"
                strokeOpacity="0.5"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.4, delay: 0.45, ease: CINEMA_EASE }}
              />
            </motion.svg>

            {/* Exact center anchor for the single traveling Sudarshan Chakra */}
            <div
              ref={originRef}
              aria-hidden="true"
              className="pointer-events-none relative h-[54%] w-[54%]"
            />
          </div>
        </motion.div>

        {/* Warm living diya embers drifting upward (pre-baked sprite, 60fps) */}
        <EmberCanvas
          density="hero"
          className="absolute inset-0 z-[15] h-full w-full opacity-80"
        />

        {/* Silky deep bottom dissolve matching #king (#0B0A09) — ZERO hard horizontal cut seam! */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[16] h-[50svh] bg-gradient-to-t from-[#0B0A09] via-[#0B0A09]/84 to-transparent lg:h-[44svh] lg:via-[#0B0A09]/68"
        />

        {/* Subtle obsidian bridge mist softening Hero -> Section I transition */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-[-14svh] z-[17] h-[30svh] bg-gradient-to-b from-transparent via-[#0B0A09] to-transparent"
        />

        {/* Hero Typography Lockup — every line & button rises smoothly from below */}
        <motion.div
          style={{ opacity: heroTextOpacity, y: heroTextY }}
          className="relative z-20 mx-auto flex w-full max-w-3xl flex-col items-center px-5 pb-9 text-center will-change-transform sm:px-8 sm:pb-12 lg:pb-11"
        >
          <motion.p
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.38, ease: CINEMA_EASE }}
            className={`text-[#B8A68A] ${isHi
              ? "font-devanagari text-xs tracking-[0.06em] sm:text-sm"
              : "font-ui text-[9px] font-light uppercase tracking-[0.34em] sm:text-[11px]"
              }`}
          >
            {t.hero.eyebrow}
          </motion.p>

          <motion.h1
            key={locale}
            initial={{ opacity: 0, y: 48, letterSpacing: isHi ? "0em" : "0.22em" }}
            animate={{
              opacity: 1,
              y: 0,
              letterSpacing: isHi ? "0em" : "0.18em",
            }}
            transition={{ duration: 0.9, delay: 0.5, ease: CINEMA_EASE }}
            className={`mt-2 whitespace-nowrap text-[#EDE6DA] ${isHi
              ? "font-devanagari text-[clamp(2.85rem,10vw,5.4rem)] font-normal leading-[1.08]"
              : "font-cinzel text-[clamp(1.85rem,4.9vw,4.35rem)] font-medium leading-[1.05]"
              }`}
          >
            {t.hero.title}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 44 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.66, ease: CINEMA_EASE }}
            className={`mt-1.5 text-[#D9A441] ${isHi
              ? "font-cinzel text-xs tracking-[0.38em] sm:text-sm"
              : "font-devanagari text-xl tracking-[0.08em] sm:text-3xl"
              }`}
          >
            {t.hero.devanagari}
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.8, ease: CINEMA_EASE }}
            className={`mt-3 max-w-xl text-[#EDE6DA]/92 ${isHi
              ? "font-devanagari text-base leading-[1.65] sm:text-lg"
              : "font-serif-editorial text-lg font-light italic leading-[1.42] sm:text-2xl"
              }`}
          >
            {t.hero.tagline}
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.82, delay: 0.94, ease: CINEMA_EASE }}
            className={`mt-2 text-[#B8A68A] ${isHi
              ? "font-devanagari text-[11px] tracking-[0.06em]"
              : "font-ui text-[9px] font-light uppercase tracking-[0.16em] sm:text-[10px] sm:tracking-[0.26em]"
              }`}
          >
            {t.hero.meta}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 42 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.88, delay: 1.08, ease: CINEMA_EASE }}
            className="mt-5 flex flex-wrap items-center justify-center gap-3 sm:mt-6 sm:gap-4"
          >
            <button
              type="button"
              onClick={onNotifyClick}
              className={`cursor-pointer bg-[#D9A441] px-6 py-3 text-[#0B0A09] shadow-[0_14px_40px_rgba(217,164,65,0.22)] transition-all duration-300 hover:bg-[#F2C464] active:scale-[0.98] sm:px-7 sm:py-3.5 ${isHi
                ? "font-devanagari text-sm tracking-[0.05em]"
                : "font-ui text-[10px] font-semibold uppercase tracking-[0.24em] sm:text-[11px]"
                }`}
            >
              {t.notifyCta}
            </button>

            <a
              href="#king"
              className={`group inline-flex items-center gap-2 border border-[#D9A441]/38 bg-[#060504]/55 px-5 py-3 text-[#EDE6DA] backdrop-blur-sm transition-all duration-300 hover:border-[#D9A441] hover:text-[#D9A441] sm:px-6 sm:py-3.5 ${isHi
                ? "font-devanagari text-sm tracking-[0.04em]"
                : "font-ui text-[10px] font-light uppercase tracking-[0.2em] sm:text-[11px]"
                }`}
            >
              <span>{t.hero.explore}</span>
              <ArrowDown className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
            </a>
          </motion.div>
        </motion.div>
      </section>

      {/* ================================================================
          SECTION I — THE KING + PERMANENTLY SPINNING SUDARSHAN CHAKRA
          Receives the traveling Chakra directly from the Mahishmati dawn
          mandala and keeps it spinning forever inside its gold bezel!
         ================================================================ */}
      <section
        id="king"
        ref={kingRef}
        className="relative bg-[#0B0A09] py-14 sm:py-24 lg:py-32"
      >
        <div
          aria-hidden="true"
          className="stone-surface pointer-events-none absolute inset-0 opacity-[0.11]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[28%] h-[460px] w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(217,164,65,0.16)_0%,rgba(217,164,65,0.04)_44%,transparent_72%)] lg:left-[28%] lg:top-1/2 lg:h-[580px] lg:w-[580px]"
        />

        <div className="relative z-10 mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-14 lg:px-12">
          {/* LEFT — Precision Antique-Gold Calibration Bezel */}
          <div className="flex flex-col items-center justify-center lg:col-span-6">
            <motion.div
              style={{ scale: kingChakraScale }}
              initial={{ opacity: 0.7, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.9, ease: CINEMA_EASE }}
              className="relative flex h-[280px] w-[280px] items-center justify-center sm:h-[390px] sm:w-[390px] lg:h-[450px] lg:w-[450px] xl:h-[490px] xl:w-[490px]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full border border-[#D9A441]/25 bg-[radial-gradient(circle_at_center,#000000_55%,rgba(19,15,10,0.85)_78%,rgba(11,10,9,0.2)_100%)] shadow-[inset_0_0_55px_rgba(0,0,0,0.95),0_28px_80px_rgba(0,0,0,0.8)]"
              />

              <svg
                viewBox="0 0 500 500"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full animate-slow-spin-reverse opacity-85 will-change-transform"
              >
                <circle
                  cx="250"
                  cy="250"
                  r="246"
                  fill="none"
                  stroke="rgba(217,164,65,0.24)"
                  strokeWidth="0.75"
                />
                <circle
                  cx="250"
                  cy="250"
                  r="224"
                  fill="none"
                  stroke="rgba(217,164,65,0.16)"
                  strokeWidth="0.7"
                  strokeDasharray="2 7"
                />
                {ticks.map((tk) => (
                  <line
                    key={tk.i}
                    x1={tk.x1}
                    y1={tk.y1}
                    x2={tk.x2}
                    y2={tk.y2}
                    stroke={tk.isMajor ? "#F2C464" : "rgba(184,166,138,0.34)"}
                    strokeWidth={tk.isMajor ? 1.8 : 0.7}
                  />
                ))}
              </svg>

              {/* Subtle Doctor-Strange-style golden spark roll igniting once the Chakra seats here */}
              <ChakraSparkRing scrollProgress={heroScroll} />

              {/* Target socket measuring exact center/size for the single traveling Chakra (pre-hydration fallback only) */}
              <div
                ref={bezelSocketRef}
                className="relative z-10 flex h-[82%] w-[82%] items-center justify-center"
              >
                {!coords.ready && (
                  <img
                    src="/images/weapon-chakra.webp"
                    alt="Sudarshan Chakra — the sacred discus of Shri Vishnu"
                    className="h-full w-full animate-slow-spin object-contain"
                  />
                )}
              </div>
            </motion.div>

            <RevealText delay={0.18} className="mt-4 text-center">
              <p className="font-devanagari text-lg text-[#D9A441]">सुदर्शन चक्र</p>
              <p
                className={`mt-0.5 text-[#B8A68A]/75 ${isHi
                  ? "font-devanagari text-xs"
                  : "font-ui text-[10px] font-light uppercase tracking-[0.26em]"
                  }`}
              >
                {isHi ? "न्याय की धुरी" : "The Cosmic Axis · Turning Forever"}
              </p>
            </RevealText>
          </div>

          {/* RIGHT — Who was Sahastrabahu? + refined throne vignette plate */}
          <div className="lg:col-span-6 lg:pl-4">
            <RevealText>
              <p className={`${eyebrowFont} text-[#D9A441]`}>{t.king.eyebrow}</p>
            </RevealText>
            <RevealText delay={0.1}>
              <h2
                className={`mt-3 text-[#EDE6DA] ${headingFont} text-[clamp(1.85rem,3.6vw,3.15rem)] sm:mt-4`}
              >
                {t.king.heading}
              </h2>
            </RevealText>
            <GoldRule className="my-5 w-20 sm:my-6" delay={0.18} />
            <RevealText delay={0.22}>
              <p className={`${bodyFont} max-w-[38rem] text-[#D8CFC0]`}>{t.king.body}</p>
            </RevealText>
            <RevealText delay={0.28}>
              <p
                className={`mt-5 border-l border-[#D9A441]/55 pl-4 text-[#EDE6DA]/82 ${isHi
                  ? "font-devanagari text-base leading-[1.75]"
                  : "font-serif-editorial text-lg italic leading-[1.5]"
                  }`}
              >
                {t.king.epigraph}
              </p>
            </RevealText>

            <RevealText delay={0.34} className="mt-7">
              <div className="relative aspect-[16/9] max-w-md overflow-hidden bg-[#070605]">
                <img
                  src="/images/the-wheel.jpg"
                  alt="Kartavirya Arjuna seated on the throne of Mahishmati"
                  loading="lazy"
                  className="h-full w-full object-cover object-[center_20%]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_44%,rgba(11,10,9,0.76)_92%,#0B0A09_100%)]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 border border-[#D9A441]/14"
                />
              </div>
              <p className={`mt-3 ${metaFont} text-[#B8A68A]`}>{t.king.meta}</p>
            </RevealText>
          </div>
        </div>
      </section>
    </div>
  );
}
