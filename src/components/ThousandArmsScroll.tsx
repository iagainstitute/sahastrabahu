"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { COPY, type Locale } from "@/data/content";

interface ThousandArmsScrollProps {
  locale: Locale;
}

export function ThousandArmsScroll({ locale }: ThousandArmsScrollProps) {
  const t = COPY[locale];
  const isHi = locale === "hi";
  const trackRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  // Luxurious damped scrub so mouse wheel & mobile touch both feel like a 60fps IMAX reel
  const smoothP = useSpring(scrollYProgress, {
    stiffness: 88,
    damping: 24,
    mass: 0.6,
    restDelta: 0.0005,
  });

  // Stage slow dolly push-in
  const stageScale = useTransform(smoothP, [0, 1], [1.0, 1.07]);

  // Opening pure native open-arms image dissolves quickly into the animated wing rig (zero seam!)
  const openFullOpacity = useTransform(smoothP, [0, 0.12, 0.28], [1, 0.85, 0]);

  // Left radiating golden arms fan pivots clockwise inward & tucks cleanly BEHIND his shoulder!
  const leftRotate = useTransform(smoothP, [0.06, 0.78], [0, 26]);
  const leftScale = useTransform(smoothP, [0.06, 0.78], [1, 0.30]);
  const leftX = useTransform(smoothP, [0.06, 0.78], ["0%", "5.5%"]);
  const wingsOpacity = useTransform(smoothP, [0, 0.44, 0.76], [1, 0.88, 0]);

  // Right radiating golden arms fan pivots counter-clockwise inward & tucks cleanly BEHIND his shoulder!
  const rightRotate = useTransform(smoothP, [0.06, 0.78], [0, -26]);
  const rightScale = useTransform(smoothP, [0.06, 0.78], [1, 0.30]);
  const rightX = useTransform(smoothP, [0.06, 0.78], ["0%", "-5.5%"]);

  // Foreground torso + closed-arms plate solidifies cleanly in front of closing arms
  const centerBodyOpacity = useTransform(smoothP, [0.04, 0.22, 1], [0, 1, 1]);

  // Cosmic Sudarshan Chakra wheel tightens behind his heart as 1000 arms unite into ONE wheel!
  const chakraRotate = useTransform(smoothP, [0, 1], [-28, 118]);
  const chakraScale = useTransform(smoothP, [0, 0.85, 1], [1.42, 0.72, 0.68]);
  const chakraOpacity = useTransform(smoothP, [0, 0.35, 0.75, 1], [0.12, 0.38, 0.3, 0.22]);

  // Warm golden unification flash when arms finish tucking into one sovereign body
  const auraOpacity = useTransform(smoothP, [0.48, 0.68, 0.92], [0, 0.62, 0.16]);
  const auraScale = useTransform(smoothP, [0.48, 0.92], [0.6, 1.4]);

  // Clean zero-overlap narrative cross-fade inside pinned stage
  const introOpacity = useTransform(smoothP, [0, 0.32, 0.44], [1, 0.95, 0]);
  const introY = useTransform(smoothP, [0.32, 0.45], [0, -14]);
  const quoteOpacity = useTransform(smoothP, [0.54, 0.68, 1], [0, 1, 1]);
  const quoteY = useTransform(smoothP, [0.54, 0.69], [20, 0]);

  const progressLabels = isHi
    ? { start: "सहस्त्र भुजाएँ", end: "एक चक्र" }
    : { start: "THOUSAND ARMS", end: "ONE WHEEL" };

  return (
    <section
      id="wheel"
      ref={trackRef}
      className="relative h-[220vh] w-full bg-[#070605] sm:h-[250vh] lg:h-[280vh]"
    >
      {/* Full-viewport sticky cinema theater */}
      <div className="sticky top-0 flex h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#070605]">
        {/* Ambient golden warmth behind mobile letterbox margins */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_48%_at_50%_46%,rgba(217,164,65,0.14)_0%,#070605_72%)]"
        />

        {/* UNIFIED ASPECT-LOCKED STAGE: full-bleed on desktop, full uncropped wingspan on mobile! */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center lg:block">
          <motion.div
            style={{ scale: stageScale }}
            className="relative aspect-[1376/768] w-full overflow-hidden will-change-transform lg:aspect-auto lg:h-full lg:w-full"
          >
            {/* Layer 0: Base rock-solid Sahastrabahu CLOSED (2 arms) + Narmada + armies + golden sky */}
            <img
              src="/images/the-wheel-closed.jpg"
              alt="Sahastrabahu standing calm in the Narmada with his thousand arms withdrawn into one sovereign form"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />

            {/* Layer 1: Giant antique-gold Sudarshan Chakra spokes contracting behind his heart */}
            <motion.svg
              viewBox="0 0 600 600"
              aria-hidden="true"
              style={{ rotate: chakraRotate, scale: chakraScale, opacity: chakraOpacity }}
              className="pointer-events-none absolute left-1/2 top-[44%] h-[82%] w-[82%] -translate-x-1/2 -translate-y-1/2 mix-blend-screen will-change-transform"
            >
              <circle cx="300" cy="300" r="286" fill="none" stroke="#F2C464" strokeWidth="1.2" />
              <circle
                cx="300"
                cy="300"
                r="238"
                fill="none"
                stroke="#D9A441"
                strokeWidth="0.9"
                strokeDasharray="4 10"
              />
              <circle cx="300" cy="300" r="156" fill="none" stroke="#F2C464" strokeWidth="0.8" />
              {Array.from({ length: 24 }, (_, i) => (
                <line
                  key={i}
                  x1="300"
                  y1="300"
                  x2="300"
                  y2={i % 2 === 0 ? "18" : "74"}
                  stroke="#F2C464"
                  strokeWidth={i % 4 === 0 ? "1.6" : "0.7"}
                  transform={`rotate(${i * 15} 300 300)`}
                />
              ))}
            </motion.svg>

            {/* Layer 2A: Left fan of radiating golden arms physically swinging inward & closing! */}
            <motion.img
              src="/images/wheel-arms-left.webp"
              alt=""
              aria-hidden="true"
              style={{
                rotate: leftRotate,
                scale: leftScale,
                x: leftX,
                opacity: wingsOpacity,
                transformOrigin: "45% 42%",
              }}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center will-change-transform"
            />

            {/* Layer 2B: Right fan of radiating golden arms physically swinging inward & closing! */}
            <motion.img
              src="/images/wheel-arms-right.webp"
              alt=""
              aria-hidden="true"
              style={{
                rotate: rightRotate,
                scale: rightScale,
                x: rightX,
                opacity: wingsOpacity,
                transformOrigin: "55% 42%",
              }}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center will-change-transform"
            />

            {/* Layer 3: Center torso + crown + closed 2 arms pinned IN FRONT so arms tuck BEHIND his shoulders */}
            <motion.img
              src="/images/wheel-torso-center.webp"
              alt=""
              aria-hidden="true"
              style={{ opacity: centerBodyOpacity }}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center will-change-transform"
            />

            {/* Layer 4: Opening pristine native full-spread image dissolving seamlessly at scroll start */}
            <motion.img
              src="/images/the-wheel-open.jpg"
              alt="Sahastrabahu rising from the Narmada with a thousand golden arms spread wide open"
              style={{ opacity: openFullOpacity }}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center will-change-transform"
            />

            {/* Layer 5: Warm golden unification pulse blooming around his heart as the thousand arms close */}
            <motion.div
              aria-hidden="true"
              style={{ opacity: auraOpacity, scale: auraScale }}
              className="pointer-events-none absolute left-1/2 top-[43%] h-[42%] w-[42%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,232,162,0.58)_0%,rgba(217,164,65,0.22)_42%,transparent_72%)] mix-blend-screen will-change-transform"
            />

            {/* Gentle top/bottom feather so mobile edges blend seamlessly & desktop text has razor-sharp contrast */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#070605] to-transparent lg:h-44 lg:from-[#070605]/72"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#070605] to-transparent lg:h-[265px] lg:from-[#070605]/96 lg:via-[#070605]/68"
            />
          </motion.div>
        </div>

        {/* TOP PINNED EDITORIAL HEADER — centered on mobile, framed cleanly in left sky on desktop so golden crown stays 100% unobstructed! */}
        <div className="relative z-20 mx-auto w-full max-w-[1440px] px-5 pt-20 text-center sm:px-8 sm:pt-24 lg:px-12 lg:pt-24 lg:text-left">
          <div className="lg:max-w-[330px]">
            <p
              className={`text-[#D9A441] drop-shadow-[0_2px_16px_rgba(0,0,0,0.95)] ${
                isHi
                  ? "font-devanagari text-sm tracking-[0.06em]"
                  : "font-ui text-[10px] font-medium uppercase tracking-[0.3em] sm:text-[11px]"
              }`}
            >
              {t.wheel.eyebrow}
            </p>
            <h2
              className={`mt-2 text-[#EDE6DA] drop-shadow-[0_6px_28px_rgba(0,0,0,0.95)] sm:mt-2.5 ${
                isHi
                  ? "font-devanagari text-[clamp(1.65rem,4.2vw,2.65rem)] font-normal leading-[1.2]"
                  : "font-cinzel text-[clamp(1.45rem,2.6vw,2.2rem)] font-normal uppercase tracking-[0.08em] leading-[1.18]"
              }`}
            >
              {t.wheel.heading}
            </h2>
          </div>
        </div>

        {/* BOTTOM PINNED STORY + QUOTE CROSSFADE + SCRUB RAIL */}
        <div className="relative z-20 mx-auto w-full max-w-3xl px-5 pb-7 text-center sm:px-8 sm:pb-10 lg:pb-9">
          <div className="relative min-h-[116px] sm:min-h-[112px]">
            {/* Phase 1: Thousand arms lore */}
            <motion.div
              style={{ opacity: introOpacity, y: introY }}
              className="absolute inset-x-0 bottom-2 will-change-transform"
            >
              <p
                className={`mx-auto max-w-2xl text-[#EDE6DA]/92 drop-shadow-[0_2px_18px_rgba(0,0,0,0.95)] ${
                  isHi
                    ? "font-devanagari text-sm leading-[1.75] sm:text-base"
                    : "font-serif-editorial text-lg font-light leading-[1.52] sm:text-[1.24rem]"
                }`}
              >
                {t.wheel.body}
              </p>
              <p
                className={`mt-2 text-[#D9A441]/92 drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)] ${
                  isHi
                    ? "font-devanagari text-xs sm:text-sm"
                    : "font-serif-editorial text-base italic sm:text-lg"
                }`}
              >
                {t.wheel.question}
              </p>
            </motion.div>

            {/* Phase 2: Signature quote emerging right as the arms unite into ONE wheel */}
            <motion.blockquote
              style={{ opacity: quoteOpacity, y: quoteY }}
              className="absolute inset-x-0 bottom-1 will-change-transform"
            >
              <p className="font-devanagari text-[1.2rem] leading-[1.48] text-[#F2C464] drop-shadow-[0_4px_22px_rgba(0,0,0,0.95)] sm:text-[1.6rem]">
                “{t.wheel.quoteDevanagari}”
              </p>
              {locale === "en" && (
                <footer className="font-serif-editorial mt-2 text-base italic text-[#EDE6DA]/95 drop-shadow-[0_2px_14px_rgba(0,0,0,0.95)] sm:text-xl">
                  {t.wheel.quoteEn}
                </footer>
              )}
            </motion.blockquote>
          </div>

          {/* Refined minimal scroll scrub indicator rail */}
          <div className="mx-auto mt-5 flex max-w-sm items-center gap-3.5 sm:mt-6 sm:max-w-md">
            <span
              className={`shrink-0 text-[#B8A68A]/85 ${
                isHi
                  ? "font-devanagari text-[11px]"
                  : "font-ui text-[9px] font-light uppercase tracking-[0.22em]"
              }`}
            >
              {progressLabels.start}
            </span>
            <div className="relative h-px flex-1 bg-[#D9A441]/25">
              <motion.div
                style={{ scaleX: smoothP }}
                className="h-full w-full origin-left bg-gradient-to-r from-[#D9A441] via-[#F2C464] to-[#EDE6DA]"
              />
            </div>
            <span
              className={`shrink-0 text-[#D9A441] ${
                isHi
                  ? "font-devanagari text-[11px]"
                  : "font-ui text-[9px] font-medium uppercase tracking-[0.22em]"
              }`}
            >
              {progressLabels.end}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
