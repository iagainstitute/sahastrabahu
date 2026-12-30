"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { COPY, type Locale } from "@/data/content";
import { EmberCanvas } from "./EmberCanvas";
import { CINEMA_EASE } from "./MotionPrimitives";

interface SahastrabahuCinemaJourneyProps {
  locale: Locale;
  onNotifyClick: () => void;
}

const TRACK_STOPS = [
  { id: "top", num: "0", p: 0.0 },
  { id: "king", num: "I", p: 0.23 },
  { id: "city", num: "II", p: 0.42 },
  { id: "flame", num: "III", p: 0.61 },
  { id: "wheel", num: "IV", p: 0.78 },
  { id: "status", num: "V", p: 0.96 },
] as const;

export function SahastrabahuCinemaJourney({
  locale,
  onNotifyClick,
}: SahastrabahuCinemaJourneyProps) {
  const t = COPY[locale];
  const isHi = locale === "hi";
  const trackRef = useRef<HTMLElement | null>(null);
  const [isDesktop, setIsDesktop] = useState(true);
  const [activeStop, setActiveStop] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  // One unified velvet-smooth spring driving the entire Hero -> Status movie
  const p = useSpring(scrollYProgress, {
    stiffness: 76,
    damping: 24,
    mass: 0.55,
    restDelta: 0.0005,
  });

  // Sync active chapter dot cleanly without React churn
  useEffect(() => {
    return scrollYProgress.on("change", (v) => {
      let best = 0;
      if (v >= 0.87) best = 5;
      else if (v >= 0.70) best = 4;
      else if (v >= 0.51) best = 3;
      else if (v >= 0.33) best = 2;
      else if (v >= 0.14) best = 1;
      setActiveStop((prev) => (prev === best ? prev : best));
    });
  }, [scrollYProgress]);

  /* ----------------------------------------------------------------
     1. CONTINUOUS SAHASTRABAHU POSITION & ARMS-CLOSING CHOREOGRAPHY
        Desktop: Center (Hero) -> Right (King) -> Left (City) -> Right (Flame) -> Center (One Wheel) -> Dissolve (Status)
        Mobile:  Stays majestically centered above the dark reading panel!
     ---------------------------------------------------------------- */
  const kingXDesktop = useTransform(
    p,
    [0, 0.14, 0.24, 0.33, 0.42, 0.52, 0.61, 0.70, 0.78, 1],
    ["0%", "0%", "22%", "22%", "-21%", "-21%", "20%", "20%", "0%", "0%"]
  );
  const kingScale = useTransform(
    p,
    [0, 0.18, 0.42, 0.61, 0.78, 0.90, 1],
    [1.0, 0.98, 0.96, 0.98, 1.05, 1.07, 1.1]
  );
  // Sahastrabahu cleanly dissolves completely before Act V Status so temples & ghats shine behind columns!
  const kingOpacity = useTransform(p, [0, 0.82, 0.90, 1], [1, 1, 0, 0]);

  // Arms gradually close across the ENTIRE page from 100% open (Hero) -> 0% closed (Act IV One Wheel)!
  const openFullOpacity = useTransform(p, [0, 0.11, 0.21], [1, 0.72, 0]);
  const centerBodyOpacity = useTransform(p, [0.06, 0.19, 1], [0, 1, 1]);

  const leftRotate = useTransform(p, [0.08, 0.74], [0, 30]);
  const rightRotate = useTransform(p, [0.08, 0.74], [0, -30]);
  const wingsScale = useTransform(p, [0.08, 0.74], [1, 0.28]);
  const leftX = useTransform(p, [0.08, 0.74], ["0%", "5.5%"]);
  const rightX = useTransform(p, [0.08, 0.74], ["0%", "-5.5%"]);
  const wingsOpacity = useTransform(p, [0, 0.52, 0.74], [1, 0.85, 0]);

  // Subtle side-blend mask fade during Acts I/II/III so background worlds breathe cleanly
  const kingBgOpacity = useTransform(p, [0.14, 0.22, 0.30, 0.36], [0, 0.62, 0.62, 0]);
  const cityDawnOpacity = useTransform(p, [0.33, 0.40, 0.45, 0.52], [0, 0.66, 0.22, 0]);
  const cityDuskOpacity = useTransform(p, [0.40, 0.46, 0.50, 0.55], [0, 0.62, 0.66, 0]);
  const flameBgOpacity = useTransform(p, [0.51, 0.59, 0.66, 0.72], [0, 0.68, 0.68, 0]);
  const statusBgOpacity = useTransform(p, [0.84, 0.92, 1], [0, 0.65, 0.72]);
  const heroGhatsOpacity = useTransform(p, [0.84, 0.92, 1], [0, 0.24, 0.28]);

  // Dynamic directional readability scrim flipping smoothly left/right to match each Act
  const leftScrimOpacity = useTransform(
    p,
    [0, 0.14, 0.22, 0.30, 0.35, 0.52, 0.59, 0.66, 0.72],
    [0, 0.1, 0.92, 0.92, 0, 0, 0.94, 0.94, 0]
  );
  const rightScrimOpacity = useTransform(
    p,
    [0, 0.33, 0.40, 0.48, 0.53],
    [0, 0, 0.94, 0.94, 0]
  );

  /* ----------------------------------------------------------------
     2. REAL PHOTOREALISTIC ANCIENT WEAPONS (Clean Sky Depth, ZERO Face/Text Collision!)
     ---------------------------------------------------------------- */
  // Sudarshan Chakra — Act III hero showcase in open left sky (behind Sahastrabahu!)
  const chakraAct3Opacity = useTransform(
    p,
    [0.51, 0.57, 0.65, 0.70],
    [0, 0.42, 0.36, 0]
  );
  // Subtle behind-the-shoulders Sudarshan Chakra halo in Act IV (never covers chest/dhoti!)
  const chakraHaloOpacity = useTransform(
    p,
    [0.69, 0.76, 0.83, 0.88],
    [0, 0.56, 0.52, 0]
  );
  const chakraRotate = useTransform(p, [0, 1], [-24, 340]);

  // Royal War Bow (Dhanush) — glides cleanly in the open upper-center sky gap during Act I
  const dhanushOpacity = useTransform(
    p,
    [0.14, 0.20, 0.28, 0.34, 0.72, 0.78, 0.85],
    [0, 0.88, 0.84, 0, 0, 0.26, 0]
  );
  const dhanushX = useTransform(
    p,
    [0.14, 0.24, 0.34, 0.72, 0.78],
    ["-10%", "0%", "8%", "-22%", "-22%"]
  );
  const dhanushY = useTransform(p, [0.14, 0.24, 0.34], ["8%", "0%", "-6%"]);
  const dhanushRotate = useTransform(p, [0.14, 0.34], [-26, -12]);

  // Sacred War Arrow (Tir / Bana) — glides cleanly across the OPEN UPPER SKY above the king in Act II
  const tirOpacity = useTransform(
    p,
    [0.33, 0.38, 0.46, 0.51, 0.73, 0.79, 0.85],
    [0, 0.94, 0.92, 0, 0, 0.24, 0]
  );
  const tirX = useTransform(p, [0.33, 0.42, 0.51], ["-8%", "16%", "40%"]);
  const tirY = useTransform(p, [0.33, 0.42, 0.51], ["6%", "0%", "-6%"]);
  const tirRotate = useTransform(p, [0.33, 0.51], [-8, -3]);

  // Golden unification pulse behind chest as arms close at Act IV
  const pulseOpacity = useTransform(p, [0.68, 0.76, 0.86], [0, 0.58, 0]);
  const pulseScale = useTransform(p, [0.68, 0.84], [0.65, 1.38]);

  /* ----------------------------------------------------------------
     3. STRICT ZERO-OVERLAP CHAPTER TEXT CROSSFADES
     ---------------------------------------------------------------- */
  const act0Opacity = useTransform(p, [0, 0.09, 0.14], [1, 0.92, 0]);
  const act0Y = useTransform(p, [0, 0.14], [0, -24]);

  const act1Opacity = useTransform(p, [0.17, 0.21, 0.28, 0.32], [0, 1, 1, 0]);
  const act1Y = useTransform(p, [0.17, 0.22, 0.28, 0.32], [22, 0, 0, -18]);

  const act2Opacity = useTransform(p, [0.36, 0.40, 0.47, 0.51], [0, 1, 1, 0]);
  const act2Y = useTransform(p, [0.36, 0.41, 0.47, 0.51], [22, 0, 0, -18]);

  const act3Opacity = useTransform(p, [0.55, 0.59, 0.65, 0.69], [0, 1, 1, 0]);
  const act3Y = useTransform(p, [0.55, 0.60, 0.65, 0.69], [22, 0, 0, -18]);

  const act4Opacity = useTransform(p, [0.73, 0.77, 0.83, 0.87], [0, 1, 1, 0]);
  const act4Y = useTransform(p, [0.73, 0.78, 0.83, 0.87], [22, 0, 0, -18]);

  const act5Opacity = useTransform(p, [0.89, 0.93, 1], [0, 1, 1]);
  const act5Y = useTransform(p, [0.89, 0.94], [24, 0]);

  const eyebrowFont = isHi
    ? "font-devanagari text-xs tracking-[0.06em] sm:text-sm"
    : "font-ui text-[10px] font-medium uppercase tracking-[0.28em] sm:text-[11px]";
  const headingFont = isHi
    ? "font-devanagari font-normal leading-[1.22]"
    : "font-cinzel font-normal uppercase tracking-[0.06em] leading-[1.14]";
  const bodyFont = isHi
    ? "font-devanagari text-[0.95rem] leading-[1.78] sm:text-[1.08rem] sm:leading-[1.86]"
    : "font-serif-editorial text-[1.05rem] font-light leading-[1.52] sm:text-[1.22rem] sm:leading-[1.64]";
  const metaFont = isHi
    ? "font-devanagari text-[11px] tracking-[0.06em] sm:text-xs"
    : "font-ui text-[9px] font-light uppercase tracking-[0.22em] sm:text-[10px]";

  const jumpToStop = (progressFraction: number) => {
    const el = trackRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const span = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + span * progressFraction, behavior: "smooth" });
  };

  return (
    <section
      ref={trackRef}
      className="relative h-[510vh] w-full bg-[#060504] sm:h-[560vh] lg:h-[620vh]"
    >
      {/* Precision scroll anchors for header & footer chapter jump links */}
      {TRACK_STOPS.map((stop) => (
        <div
          key={stop.id}
          id={stop.id}
          aria-hidden="true"
          style={{ top: `calc((100% - 100svh) * ${stop.p})` }}
          className="pointer-events-none absolute left-0 h-px w-px"
        />
      ))}

      {/* STICKY FULL-VIEWPORT IMAX THEATER */}
      <div className="sticky top-0 flex h-[100svh] w-full flex-col overflow-hidden bg-[#060504]">
        {/* Deep tactile obsidian base */}
        <div
          aria-hidden="true"
          className="stone-surface pointer-events-none absolute inset-0 opacity-[0.14]"
        />

        {/* -------- BACKGROUND REAL CANVA WORLD PLATES -------- */}
        {/* Act I — The King throne atmosphere */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: kingBgOpacity }}
          className="pointer-events-none absolute inset-0 will-change-transform"
        >
          <img
            src="/images/the-king.jpg"
            alt=""
            className="h-full w-full object-cover object-[center_24%] brightness-[0.58] contrast-[1.08]"
          />
        </motion.div>

        {/* Act II — Maheshwar sunrise -> blue hour dusk live time-lapse */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: cityDawnOpacity }}
          className="pointer-events-none absolute inset-0 will-change-transform"
        >
          <img
            src="/images/the-city.jpg"
            alt=""
            className="h-full w-full object-cover object-center brightness-[0.65]"
          />
        </motion.div>
        <motion.div
          aria-hidden="true"
          style={{ opacity: cityDuskOpacity }}
          className="pointer-events-none absolute inset-0 will-change-transform"
        >
          <img
            src="/images/maheshwar-dusk.png"
            alt=""
            className="h-full w-full object-cover object-center brightness-[0.68]"
          />
        </motion.div>

        {/* Act III — Rajarajeshwar temple Akhand Deep */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: flameBgOpacity }}
          className="pointer-events-none absolute inset-0 will-change-transform"
        >
          <img
            src="/images/the-flame.jpg"
            alt=""
            className="h-full w-full object-cover object-[60%_center] brightness-[0.62]"
          />
          <div className="animate-flame-breath absolute left-[62%] top-[44%] h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(255,196,86,0.38)_0%,rgba(217,120,25,0.12)_48%,transparent_72%)] mix-blend-screen" />
        </motion.div>

        {/* Act V — Twilight Narmada dusk + original king dawn ghat silhouette */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: statusBgOpacity }}
          className="pointer-events-none absolute inset-0 will-change-transform"
        >
          <img
            src="/images/status-narmada.jpg"
            alt=""
            className="h-full w-full object-cover object-center brightness-[0.62]"
          />
        </motion.div>
        <motion.div
          aria-hidden="true"
          style={{ opacity: heroGhatsOpacity }}
          className="pointer-events-none absolute inset-0 mix-blend-lighten will-change-transform"
        >
          <img
            src="/images/hero-ghats.jpg"
            alt=""
            className="h-full w-full object-cover object-[24%_center]"
          />
        </motion.div>

        {/* -------- LIVING SAHASTRABAHU CENTERPIECE (Moves & Closes Arms Continuously!) -------- */}
        <motion.div
          style={{
            x: isDesktop ? kingXDesktop : "0%",
            scale: kingScale,
            opacity: kingOpacity,
          }}
          className="pointer-events-none absolute inset-x-0 top-[68px] z-10 flex h-[38svh] items-center justify-center will-change-transform sm:top-[78px] sm:h-[46svh] lg:inset-0 lg:top-0 lg:h-full"
        >
          <div className="relative aspect-[1376/768] w-full overflow-hidden lg:aspect-auto lg:h-full lg:w-full">
            {/* Layer 0: Base rock-solid Sahastrabahu CLOSED (2 arms) */}
            <img
              src="/images/the-wheel-closed.jpg"
              alt="Sahastrabahu standing in the sacred Narmada river"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />

            {/* Layer 0.5: Glowing antique-gold Sudarshan Chakra halo tucked BEHIND Sahastrabahu's shoulders in Act IV */}
            <motion.div
              aria-hidden="true"
              style={{ opacity: chakraHaloOpacity }}
              className="pointer-events-none absolute inset-0 z-[5] flex items-center justify-center"
            >
              <motion.svg
                viewBox="0 0 600 600"
                style={{ rotate: chakraRotate }}
                className="h-[88%] w-[88%] -translate-y-[8%] mix-blend-screen will-change-transform"
              >
                <circle cx="300" cy="300" r="286" fill="none" stroke="#F2C464" strokeWidth="1.4" />
                <circle
                  cx="300"
                  cy="300"
                  r="242"
                  fill="none"
                  stroke="#D9A441"
                  strokeWidth="1.0"
                  strokeDasharray="4 10"
                />
                <circle cx="300" cy="300" r="175" fill="none" stroke="#F2C464" strokeWidth="0.9" />
                {Array.from({ length: 24 }, (_, i) => (
                  <line
                    key={i}
                    x1="300"
                    y1="300"
                    x2="300"
                    y2={i % 2 === 0 ? "20" : "78"}
                    stroke="#F2C464"
                    strokeWidth={i % 4 === 0 ? "1.6" : "0.75"}
                    transform={`rotate(${i * 15} 300 300)`}
                  />
                ))}
              </motion.svg>
            </motion.div>

            {/* Layer 1: Left radiating golden arms wing swinging clockwise inward */}
            <motion.img
              src="/images/wheel-arms-left.webp"
              alt=""
              aria-hidden="true"
              style={{
                rotate: leftRotate,
                scale: wingsScale,
                x: leftX,
                opacity: wingsOpacity,
                transformOrigin: "45% 42%",
              }}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center will-change-transform"
            />

            {/* Layer 2: Right radiating golden arms wing swinging counter-clockwise inward */}
            <motion.img
              src="/images/wheel-arms-right.webp"
              alt=""
              aria-hidden="true"
              style={{
                rotate: rightRotate,
                scale: wingsScale,
                x: rightX,
                opacity: wingsOpacity,
                transformOrigin: "55% 42%",
              }}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center will-change-transform"
            />

            {/* Layer 3: Foreground torso + 2 natural closed arms (arms tuck BEHIND his shoulders!) */}
            <motion.img
              src="/images/wheel-torso-center.webp"
              alt=""
              aria-hidden="true"
              style={{ opacity: centerBodyOpacity }}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center will-change-transform"
            />

            {/* Layer 4: Opening pristine full-spread hero plate dissolving cleanly into animated rig */}
            <motion.img
              src="/images/the-wheel-open.jpg"
              alt="Sahastrabahu with a thousand golden arms spread wide open"
              style={{ opacity: openFullOpacity }}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center will-change-transform"
            />

            {/* Layer 5: Warm golden unification pulse right around his heart in Act IV */}
            <motion.div
              aria-hidden="true"
              style={{ opacity: pulseOpacity, scale: pulseScale }}
              className="pointer-events-none absolute left-1/2 top-[43%] h-[42%] w-[42%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,232,162,0.6)_0%,rgba(217,164,65,0.2)_44%,transparent_72%)] mix-blend-screen will-change-transform"
            />

            {/* Side feather melt so moving Sahastrabahu dissolves cleanly into surrounding chapters on desktop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 hidden lg:block lg:bg-[linear-gradient(90deg,#060504_0%,transparent_20%,transparent_80%,#060504_100%)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#060504] to-transparent lg:h-40"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-[#060504]/80 to-transparent lg:h-28"
            />
          </div>
        </motion.div>

        {/* -------- REAL PHOTOREALISTIC ANCIENT WEAPONS (Clean Sky Depth, Never Blocking Face/Text!) -------- */}
        {/* 1. Sudarshan Chakra — Act III background shrine artifact (left sky on desktop, top-right accent on mobile) */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: chakraAct3Opacity }}
          className="pointer-events-none absolute right-5 top-[82px] z-[15] will-change-transform sm:right-8 lg:left-[30%] lg:right-auto lg:top-[16%]"
        >
          <motion.img
            src="/images/weapon-chakra.webp"
            alt=""
            style={{ rotate: chakraRotate }}
            className="h-[92px] w-[92px] object-contain drop-shadow-[0_0_32px_rgba(217,164,65,0.3)] sm:h-[136px] sm:w-[136px] lg:h-[265px] lg:w-[265px] will-change-transform"
          />
        </motion.div>

        {/* 2. Ancient Royal War Bow (Dhanush) — floating cleanly in the upper-center golden gap in Act I */}
        <motion.div
          aria-hidden="true"
          style={{
            opacity: dhanushOpacity,
            x: dhanushX,
            y: dhanushY,
            rotate: dhanushRotate,
          }}
          className="pointer-events-none absolute left-[34%] top-[12%] z-[22] hidden w-[280px] will-change-transform lg:block xl:w-[330px]"
        >
          <img
            src="/images/weapon-dhanush.webp"
            alt=""
            className="w-full object-contain drop-shadow-[0_24px_45px_rgba(0,0,0,0.85)]"
          />
        </motion.div>

        {/* 3. Sacred War Arrow (Tir / Bana) — gliding across the OPEN UPPER SKY above the king in Act II */}
        <motion.div
          aria-hidden="true"
          style={{
            opacity: tirOpacity,
            x: tirX,
            y: tirY,
            rotate: tirRotate,
          }}
          className="pointer-events-none absolute left-4 top-[74px] z-[22] w-[176px] will-change-transform sm:left-8 sm:top-[80px] sm:w-[260px] lg:left-[34%] lg:top-[12%] lg:w-[440px]"
        >
          <img
            src="/images/weapon-tir.webp"
            alt=""
            className="w-full object-contain drop-shadow-[0_14px_30px_rgba(217,164,65,0.32)]"
          />
        </motion.div>

        {/* Subtle drifting golden diya embers */}
        <EmberCanvas
          density="hero"
          className="absolute inset-0 z-[18] h-full w-full opacity-70"
        />

        {/* -------- DIRECTIONAL OBSIDIAN READABILITY SCRIMS -------- */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: leftScrimOpacity }}
          className="pointer-events-none absolute inset-0 z-[20] hidden bg-[linear-gradient(90deg,#060504_0%,rgba(6,5,4,0.88)_36%,rgba(6,5,4,0.35)_58%,transparent_76%)] lg:block"
        />
        <motion.div
          aria-hidden="true"
          style={{ opacity: rightScrimOpacity }}
          className="pointer-events-none absolute inset-0 z-[20] hidden bg-[linear-gradient(270deg,#060504_0%,rgba(6,5,4,0.9)_38%,rgba(6,5,4,0.38)_60%,transparent_78%)] lg:block"
        />
        {/* Persistent clean lower-third obsidian veil for mobile reading & hero lockup */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[20] h-[56svh] bg-gradient-to-t from-[#060504] via-[#060504]/92 to-transparent lg:h-[44svh] lg:via-[#060504]/68"
        />

        {/* -------- CHAPTER CONTENT OVERLAYS (Strict Zero-Overlap Timeline!) -------- */}
        <div className="relative z-30 mx-auto flex h-full w-full max-w-[1440px] flex-col justify-end px-5 pb-8 sm:px-8 sm:pb-12 lg:justify-center lg:px-12 lg:pb-0">
          {/* ACT 0 — HERO (Initial arrival: Sahastrabahu full-spread thousand arms!) */}
          <motion.div
            style={{ opacity: act0Opacity, y: act0Y }}
            className={`mx-auto flex w-full max-w-3xl flex-col items-center text-center will-change-transform lg:mt-auto lg:pb-11 ${
              activeStop === 0 ? "pointer-events-auto" : "pointer-events-none"
            }`}
          >
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.12, ease: CINEMA_EASE }}
              className={`text-[#B8A68A] drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)] ${
                isHi
                  ? "font-devanagari text-xs tracking-[0.06em] sm:text-sm"
                  : "font-ui text-[9px] font-light uppercase tracking-[0.34em] sm:text-[11px]"
              }`}
            >
              {t.hero.eyebrow}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 16, letterSpacing: "0.28em" }}
              animate={{
                opacity: 1,
                y: 0,
                letterSpacing: isHi ? "0.06em" : "0.18em",
              }}
              transition={{ duration: 1.0, delay: 0.24, ease: CINEMA_EASE }}
              className={`mt-2 whitespace-nowrap text-[#EDE6DA] drop-shadow-[0_8px_36px_rgba(0,0,0,0.95)] ${
                isHi
                  ? "font-devanagari text-[clamp(2.85rem,10vw,5.4rem)] font-normal leading-[1.08]"
                  : "font-cinzel text-[clamp(1.85rem,4.9vw,4.35rem)] font-medium leading-[1.05]"
              }`}
            >
              {t.hero.title}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.4, ease: CINEMA_EASE }}
              className={`mt-1.5 text-[#D9A441] drop-shadow-[0_4px_18px_rgba(0,0,0,0.95)] ${
                isHi
                  ? "font-cinzel text-xs tracking-[0.38em] sm:text-sm"
                  : "font-devanagari text-xl tracking-[0.08em] sm:text-3xl"
              }`}
            >
              {t.hero.devanagari}
            </motion.p>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.85, delay: 0.56, ease: CINEMA_EASE }}
              className={`mt-3 max-w-xl text-[#EDE6DA]/92 drop-shadow-[0_2px_14px_rgba(0,0,0,0.95)] ${
                isHi
                  ? "font-devanagari text-base leading-[1.65] sm:text-lg"
                  : "font-serif-editorial text-lg font-light italic leading-[1.42] sm:text-2xl"
              }`}
            >
              {t.hero.tagline}
            </motion.p>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.85, delay: 0.7, ease: CINEMA_EASE }}
              className={`mt-2 text-[#B8A68A] ${
                isHi
                  ? "font-devanagari text-[11px] tracking-[0.06em]"
                  : "font-ui text-[9px] font-light uppercase tracking-[0.16em] sm:text-[10px] sm:tracking-[0.26em]"
              }`}
            >
              {t.hero.meta}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.82, ease: CINEMA_EASE }}
              className="mt-5 flex flex-wrap items-center justify-center gap-3 sm:mt-6 sm:gap-4"
            >
              <button
                type="button"
                onClick={onNotifyClick}
                className={`cursor-pointer bg-[#D9A441] px-6 py-3 text-[#0B0A09] shadow-[0_14px_40px_rgba(217,164,65,0.22)] transition-all duration-300 hover:bg-[#F2C464] active:scale-[0.98] sm:px-7 sm:py-3.5 ${
                  isHi
                    ? "font-devanagari text-sm tracking-[0.05em]"
                    : "font-ui text-[10px] font-semibold uppercase tracking-[0.24em] sm:text-[11px]"
                }`}
              >
                {t.notifyCta}
              </button>

              <button
                type="button"
                onClick={() => jumpToStop(0.23)}
                className={`group inline-flex cursor-pointer items-center gap-2 border border-[#D9A441]/38 bg-[#060504]/55 px-5 py-3 text-[#EDE6DA] backdrop-blur-sm transition-all duration-300 hover:border-[#D9A441] hover:text-[#D9A441] sm:px-6 sm:py-3.5 ${
                  isHi
                    ? "font-devanagari text-sm tracking-[0.04em]"
                    : "font-ui text-[10px] font-light uppercase tracking-[0.2em] sm:text-[11px]"
                }`}
              >
                <span>{t.hero.explore}</span>
                <ArrowDown className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
              </button>
            </motion.div>
          </motion.div>

          {/* ACT I — THE KING (Desktop Left | Sahastrabahu Right + Royal Dhanush) */}
          <motion.div
            style={{ opacity: act1Opacity, y: act1Y }}
            className="pointer-events-none absolute inset-x-5 bottom-8 max-w-xl will-change-transform sm:inset-x-8 sm:bottom-12 lg:inset-x-auto lg:bottom-auto lg:left-12 lg:top-1/2 lg:max-w-[44%] lg:-translate-y-1/2"
          >
            <p className={`${eyebrowFont} text-[#D9A441]`}>{t.king.eyebrow}</p>
            <h2
              className={`mt-2.5 text-[#EDE6DA] ${headingFont} text-[clamp(1.65rem,3.4vw,3rem)] sm:mt-3`}
            >
              {t.king.heading}
            </h2>
            <div className="my-4 h-px w-16 bg-gradient-to-r from-[#D9A441] to-transparent sm:my-5 sm:w-20" />
            <p className={`${bodyFont} text-[#EDE6DA]/90`}>{t.king.body}</p>
            <p
              className={`mt-4 border-l border-[#D9A441]/55 pl-4 text-[#EDE6DA]/80 ${
                isHi
                  ? "font-devanagari text-sm leading-[1.65]"
                  : "font-serif-editorial text-base italic leading-[1.48] sm:text-lg"
              }`}
            >
              {t.king.epigraph}
            </p>
            <p className={`mt-4 ${metaFont} text-[#B8A68A]`}>{t.king.meta}</p>
          </motion.div>

          {/* ACT II — THE CITY (Desktop Right | Sahastrabahu Left + Sacred Tir flying overhead + Sunrise→Dusk) */}
          <motion.div
            style={{ opacity: act2Opacity, y: act2Y }}
            className="pointer-events-none absolute inset-x-5 bottom-8 max-w-xl will-change-transform sm:inset-x-8 sm:bottom-12 lg:inset-x-auto lg:bottom-auto lg:right-12 lg:top-1/2 lg:max-w-[44%] lg:-translate-y-1/2"
          >
            <p className={`${eyebrowFont} text-[#D9A441]`}>{t.city.eyebrow}</p>
            <h2
              className={`mt-2.5 text-[#EDE6DA] ${headingFont} text-[clamp(1.65rem,3.4vw,3rem)] sm:mt-3`}
            >
              {t.city.heading}
            </h2>
            <div className="my-4 h-px w-16 bg-gradient-to-r from-[#D9A441] to-transparent sm:my-5 sm:w-20" />
            <p className={`${bodyFont} text-[#EDE6DA]/90`}>{t.city.body}</p>
            <p
              className={`mt-4 border-l border-[#D9A441]/55 pl-4 text-[#EDE6DA]/80 ${
                isHi
                  ? "font-devanagari text-sm leading-[1.65]"
                  : "font-serif-editorial text-base italic leading-[1.48] sm:text-lg"
              }`}
            >
              {t.city.epigraph}
            </p>
            <p className={`mt-4 ${metaFont} text-[#B8A68A]`}>{t.city.meta}</p>
          </motion.div>

          {/* ACT III — THE FLAME (Desktop Left | Sahastrabahu Right + Spinning Sudarshan Chakra + Akhand Deep) */}
          <motion.div
            style={{ opacity: act3Opacity, y: act3Y }}
            className="pointer-events-none absolute inset-x-5 bottom-8 max-w-xl will-change-transform sm:inset-x-8 sm:bottom-12 lg:inset-x-auto lg:bottom-auto lg:left-12 lg:top-1/2 lg:max-w-[44%] lg:-translate-y-1/2"
          >
            <p className={`${eyebrowFont} text-[#D9A441]`}>{t.flame.eyebrow}</p>
            <h2
              className={`mt-2.5 text-[#EDE6DA] ${headingFont} text-[clamp(1.65rem,3.4vw,3rem)] sm:mt-3`}
            >
              {t.flame.heading}
            </h2>
            <div className="my-4 h-px w-16 bg-gradient-to-r from-[#D9A441] to-transparent sm:my-5 sm:w-20" />
            <p className={`${bodyFont} text-[#EDE6DA]/90`}>{t.flame.body}</p>
            <div className="mt-4 border-l-2 border-[#D9A441] pl-4">
              <p className="font-devanagari text-lg text-[#D9A441] sm:text-xl">
                {t.flame.highlight}
              </p>
            </div>
            <p className={`mt-4 ${metaFont} text-[#B8A68A]`}>{t.flame.meta}</p>
          </motion.div>

          {/* ACT IV — ONE WHEEL (Climax: Sahastrabahu CENTER, ALL 1000 ARMS CLOSED + Chakra Heart!) */}
          <motion.div
            style={{ opacity: act4Opacity, y: act4Y }}
            className="pointer-events-none absolute inset-x-5 bottom-9 mx-auto max-w-2xl text-center will-change-transform sm:bottom-12"
          >
            <p className={`${eyebrowFont} text-[#D9A441]`}>{t.wheel.eyebrow}</p>
            <h2
              className={`mt-2 text-[#EDE6DA] drop-shadow-[0_4px_24px_rgba(0,0,0,0.95)] ${headingFont} text-[clamp(1.5rem,3.1vw,2.55rem)]`}
            >
              {t.wheel.heading}
            </h2>
            <p className="font-devanagari mt-3 text-[1.18rem] leading-[1.48] text-[#F2C464] drop-shadow-[0_4px_22px_rgba(0,0,0,0.95)] sm:text-[1.55rem]">
              “{t.wheel.quoteDevanagari}”
            </p>
            {locale === "en" && (
              <p className="font-serif-editorial mt-1.5 text-base italic text-[#EDE6DA]/95 drop-shadow-[0_2px_14px_rgba(0,0,0,0.95)] sm:text-xl">
                {t.wheel.quoteEn}
              </p>
            )}
          </motion.div>

          {/* ACT V — STATUS (Production columns handing smoothly into VI — Be the first to know!) */}
          <motion.div
            style={{ opacity: act5Opacity, y: act5Y }}
            className={`absolute inset-x-5 bottom-7 mx-auto w-auto max-w-[1340px] will-change-transform sm:inset-x-8 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 lg:inset-x-12 ${
              activeStop === 5 ? "pointer-events-auto" : "pointer-events-none"
            }`}
          >
            <p className={`${eyebrowFont} text-[#D9A441]`}>{t.status.eyebrow}</p>
            <h2
              className={`mt-2 text-[#EDE6DA] ${headingFont} text-[clamp(1.65rem,3.6vw,3.15rem)] sm:mt-3`}
            >
              {t.status.heading}
            </h2>

            <div className="mt-6 grid grid-cols-1 gap-5 sm:mt-10 md:grid-cols-3 md:gap-9 lg:mt-12 lg:gap-12">
              {t.status.columns.map((col) => (
                <div key={col.label} className="border-t border-[#D9A441]/45 pt-3.5 sm:pt-5">
                  <h3
                    className={`text-[#D9A441] ${
                      isHi
                        ? "font-devanagari text-base tracking-[0.04em]"
                        : "font-cinzel text-xs tracking-[0.22em] sm:text-sm"
                    }`}
                  >
                    {col.label}
                  </h3>
                  <p
                    className={`mt-2 text-[#EDE6DA]/90 ${
                      isHi
                        ? "font-devanagari text-sm leading-[1.7] sm:text-base"
                        : "font-serif-editorial text-base font-light leading-[1.48] sm:text-xl"
                    }`}
                  >
                    {col.text}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 hidden grid-cols-3 gap-9 border-t border-[#D9A441]/15 pt-7 md:grid lg:gap-12">
              {t.status.pillars.map((pillar) => (
                <div key={pillar.label}>
                  <h4
                    className={`text-[#B8A68A] ${
                      isHi
                        ? "font-devanagari text-sm"
                        : "font-ui text-[10px] font-medium uppercase tracking-[0.24em]"
                    }`}
                  >
                    {pillar.label}
                  </h4>
                  <p
                    className={`mt-1.5 text-[#D8CFC0]/80 ${
                      isHi
                        ? "font-devanagari text-sm leading-[1.7]"
                        : "font-serif-editorial text-lg italic leading-[1.45]"
                    }`}
                  >
                    {pillar.text}
                  </p>
                </div>
              ))}
            </div>

            <p className={`mt-6 sm:mt-10 ${metaFont} text-[#D9A441]/85`}>
              {t.status.footnote}
            </p>
          </motion.div>
        </div>

        {/* Minimal Desktop Right-Edge Chapter Scrub Rail */}
        <nav
          aria-label="Story progress"
          className="absolute right-6 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-3.5 xl:flex"
        >
          {TRACK_STOPS.map((stop, idx) => {
            const active = activeStop === idx;
            return (
              <button
                key={stop.id}
                type="button"
                onClick={() => jumpToStop(stop.p)}
                aria-label={`Jump to chapter ${stop.num}`}
                className="group flex cursor-pointer items-center gap-2 focus:outline-none"
              >
                <span
                  className={`font-cinzel text-[9px] tracking-[0.16em] transition-all duration-300 ${
                    active ? "text-[#F2C464] opacity-100" : "text-[#B8A68A]/50 opacity-0 group-hover:opacity-100"
                  }`}
                >
                  {stop.num}
                </span>
                <span
                  className={`block rounded-full transition-all duration-300 ${
                    active
                      ? "h-2.5 w-2.5 bg-[#F2C464] shadow-[0_0_12px_rgba(242,196,100,0.7)]"
                      : "h-1.5 w-1.5 border border-[#D9A441]/45 bg-transparent group-hover:border-[#D9A441]"
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Subtle Bottom Arms-Closing Progress Hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[2px] bg-[#D9A441]/12"
        >
          <motion.div
            style={{ scaleX: p }}
            className="h-full w-full origin-left bg-gradient-to-r from-[#7C5B22] via-[#D9A441] to-[#F2C464]"
          />
        </div>
      </div>
    </section>
  );
}
