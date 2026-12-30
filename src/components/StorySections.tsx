"use client";

import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { COPY, type Locale } from "@/data/content";
import {
  CINEMA_EASE,
  GoldRule,
  ParallaxFrame,
  RevealText,
} from "./MotionPrimitives";
import { ThousandArmsScroll } from "./ThousandArmsScroll";

interface StorySectionsProps {
  locale: Locale;
}

export function StorySections({ locale }: StorySectionsProps) {
  const t = COPY[locale];
  const [cityMood, setCityMood] = useState<"dawn" | "dusk">("dawn");

  const overtureRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: overtureProgress } = useScroll({
    target: overtureRef,
    offset: ["start end", "end start"],
  });
  const overtureScale = useTransform(overtureProgress, [0, 1], [1.02, 1.14]);
  const overtureY = useTransform(overtureProgress, [0, 1], [-30, 30]);

  const statusRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: statusProgress } = useScroll({
    target: statusRef,
    offset: ["start end", "end start"],
  });
  const statusY = useTransform(statusProgress, [0, 1], [-36, 36]);

  const isHi = locale === "hi";
  const headingFont = isHi
    ? "font-devanagari font-normal leading-[1.22]"
    : "font-cinzel font-normal uppercase tracking-[0.06em] leading-[1.15]";
  const bodyFont = isHi
    ? "font-devanagari text-[1.06rem] leading-[1.9] sm:text-[1.14rem]"
    : "font-serif-editorial text-[1.18rem] font-light leading-[1.68] sm:text-[1.32rem]";
  const eyebrowFont = isHi
    ? "font-devanagari text-sm tracking-[0.06em]"
    : "font-ui text-[11px] font-medium uppercase tracking-[0.28em]";
  const metaFont = isHi
    ? "font-devanagari text-xs tracking-[0.06em] sm:text-[13px]"
    : "font-ui text-[10px] font-light uppercase tracking-[0.24em] sm:text-[11px]";

  return (
    <>
      {/* PROLOGUE OVERTURE — Full-bleed Canva Hero Photograph: King on the Ghats at Dawn */}
      <section
        id="prologue"
        ref={overtureRef}
        className="relative flex min-h-[54svh] items-end overflow-hidden bg-[#070605] sm:min-h-[80svh]"
      >
        <motion.img
          src="/images/hero-ghats.jpg"
          alt="Sahastrabahu standing on the stone ghats of Mahishmati at sunrise"
          style={{ scale: overtureScale, y: overtureY }}
          className="absolute inset-0 h-full w-full object-cover object-[25%_center] will-change-transform sm:object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0A09] via-[#0B0A09]/45 to-[#0B0A09]/70"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-l from-[#0B0A09]/88 via-[#0B0A09]/38 to-transparent"
        />

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 pb-10 pt-20 sm:px-8 sm:pb-20 sm:pt-28 lg:px-12 lg:pb-28">
          <div className="max-w-xl lg:ml-auto lg:text-left">
            <RevealText>
              <p className={`${eyebrowFont} text-[#D9A441]`}>{t.overture.eyebrow}</p>
            </RevealText>
            <GoldRule className="my-5 w-16" delay={0.12} />
            <RevealText delay={0.18}>
              <blockquote
                className={`text-[#EDE6DA] ${
                  isHi
                    ? "font-devanagari text-2xl leading-[1.45] sm:text-4xl"
                    : "font-cinzel text-2xl leading-[1.28] tracking-[0.04em] sm:text-4xl lg:text-[2.65rem]"
                }`}
              >
                “{t.overture.quote}”
              </blockquote>
            </RevealText>
            <RevealText delay={0.28}>
              <p className={`mt-5 max-w-xl text-[#D8CFC0]/90 ${bodyFont} ${isHi ? "" : "italic"}`}>
                {t.overture.sub}
              </p>
            </RevealText>
          </div>
        </div>
      </section>

      {/* I — THE KING */}
      <section
        id="king"
        className="relative overflow-hidden bg-[#0B0A09] py-12 sm:py-24 lg:py-36"
      >
        {/* Subtle stone texture depth */}
        <div
          aria-hidden="true"
          className="stone-surface pointer-events-none absolute inset-0 opacity-[0.1]"
        />
        {/* Soft warm golden key-light pool grounding the royal throne portrait */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[22%] top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(217,154,55,0.08)_0%,transparent_66%)]"
        />

        <div className="relative z-10 mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-7 px-5 sm:gap-10 sm:px-8 lg:grid-cols-12 lg:gap-14 lg:px-12">
          <div className="lg:col-span-7">
            <ParallaxFrame
              src="/images/the-king.jpg"
              alt="Kartavirya Arjuna, the thousand-armed king of Mahishmati, seated on his royal throne"
              aspectClass="aspect-[16/10]"
              objectPosition="object-[center_22%]"
              edgeFeather
            />
          </div>

          <div className="lg:col-span-5 lg:pl-2">
            <RevealText>
              <p className={`${eyebrowFont} text-[#D9A441]`}>{t.king.eyebrow}</p>
            </RevealText>
            <RevealText delay={0.1}>
              <h2
                className={`mt-4 text-[#EDE6DA] ${headingFont} text-[clamp(1.85rem,3.6vw,3.15rem)]`}
              >
                {t.king.heading}
              </h2>
            </RevealText>
            <GoldRule className="my-6 w-20" delay={0.18} />
            <RevealText delay={0.22}>
              <p className={`${bodyFont} max-w-[38rem] text-[#D8CFC0]`}>{t.king.body}</p>
            </RevealText>
            <RevealText delay={0.3}>
              <p
                className={`mt-6 border-l border-[#D9A441]/55 pl-4 text-[#EDE6DA]/80 ${
                  isHi
                    ? "font-devanagari text-base leading-[1.75]"
                    : "font-serif-editorial text-lg italic leading-[1.5]"
                }`}
              >
                {t.king.epigraph}
              </p>
            </RevealText>
            <RevealText delay={0.36}>
              <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#D9A441]/15 pt-5">
                {locale === "en" && (
                  <span className="font-devanagari text-lg text-[#D9A441]">
                    {t.king.devanagari}
                  </span>
                )}
                <span className={`${metaFont} text-[#B8A68A]`}>{t.king.meta}</span>
              </div>
            </RevealText>
          </div>
        </div>
      </section>

      {/* Thin horizontal architectural section seam */}
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-[#D9A441]/20 to-transparent" />
      </div>

      {/* II — THE CITY (with Sunrise / Blue Hour Dusk dual Canva photography switch) */}
      <section
        id="city"
        className="relative overflow-hidden bg-[#0B0A09] py-12 sm:py-24 lg:py-36"
      >
        <div className="relative z-10 mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-7 px-5 sm:gap-10 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-12">
          {/* Mobile: photo first; Desktop: text left */}
          <div className="order-2 lg:order-1 lg:col-span-6 lg:pr-6">
            <RevealText>
              <p className={`${eyebrowFont} text-[#D9A441]`}>{t.city.eyebrow}</p>
            </RevealText>
            <RevealText delay={0.1}>
              <h2
                className={`mt-4 text-[#EDE6DA] ${headingFont} text-[clamp(1.85rem,3.6vw,3.15rem)]`}
              >
                {t.city.heading}
              </h2>
            </RevealText>
            <GoldRule className="my-6 w-20" delay={0.18} />
            <RevealText delay={0.22}>
              <p className={`${bodyFont} max-w-[38rem] text-[#D8CFC0]`}>{t.city.body}</p>
            </RevealText>
            <RevealText delay={0.3}>
              <p
                className={`mt-6 border-l border-[#D9A441]/55 pl-4 text-[#EDE6DA]/80 ${
                  isHi
                    ? "font-devanagari text-base leading-[1.75]"
                    : "font-serif-editorial text-lg italic leading-[1.5]"
                }`}
              >
                {t.city.epigraph}
              </p>
            </RevealText>

            {/* Tasteful Sunrise / Blue Hour plate switch showcasing BOTH Canva Maheshwar images */}
            <RevealText delay={0.36}>
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#D9A441]/15 pt-5">
                <span className={`${metaFont} text-[#B8A68A]`}>{t.city.meta}</span>
                <div
                  role="group"
                  aria-label="Maheshwar light selector"
                  className="flex items-center gap-4"
                >
                  {(["dawn", "dusk"] as const).map((mode) => {
                    const active = cityMood === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setCityMood(mode)}
                        className={`relative cursor-pointer pb-1 transition-colors duration-300 ${
                          active ? "text-[#D9A441]" : "text-[#B8A68A]/65 hover:text-[#EDE6DA]"
                        } ${
                          isHi
                            ? "font-devanagari text-xs tracking-[0.04em]"
                            : "font-ui text-[10px] uppercase tracking-[0.22em]"
                        }`}
                      >
                        {mode === "dawn" ? t.city.dawnLabel : t.city.duskLabel}
                        {active && (
                          <motion.span
                            layoutId="cityLightUnderline"
                            className="absolute inset-x-0 bottom-0 h-px bg-[#D9A441]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </RevealText>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 1.0, ease: CINEMA_EASE }}
              className="group relative aspect-[16/10] overflow-hidden bg-[#070605]"
            >
              <img
                src="/images/the-city.jpg"
                alt="Sunrise over Maheshwar stone ghats on the Narmada river"
                loading="lazy"
                className={`absolute inset-0 h-full w-full object-cover transition-all duration-1000 ease-out ${
                  cityMood === "dawn" ? "scale-100 opacity-100" : "scale-105 opacity-0"
                }`}
              />
              <img
                src="/images/maheshwar-dusk.png"
                alt="Blue hour dusk over the ancient temples and stone steps of Maheshwar"
                loading="lazy"
                className={`absolute inset-0 h-full w-full object-cover transition-all duration-1000 ease-out ${
                  cityMood === "dusk" ? "scale-100 opacity-100" : "scale-105 opacity-0"
                }`}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_46%,rgba(5,4,3,0.62)_100%)]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 border border-[#D9A441]/15"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-3 h-4 w-4 border-r border-t border-[#D9A441]/55"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b border-l border-[#D9A441]/55"
              />
            </motion.div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-[#D9A441]/20 to-transparent" />
      </div>

      {/* III — THE FLAME */}
      <section
        id="flame"
        className="relative overflow-hidden bg-[#0B0A09] py-12 sm:py-24 lg:py-36"
      >
        <div
          aria-hidden="true"
          className="stone-surface pointer-events-none absolute inset-0 opacity-[0.1]"
        />
        {/* Warm ambient firelight glow bleeding gently from the left photo side */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/4 top-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(217,140,40,0.09)_0%,transparent_66%)]"
        />

        <div className="relative z-10 mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-7 px-5 sm:gap-10 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-12">
          <div className="relative lg:col-span-6">
            <ParallaxFrame
              src="/images/the-flame.jpg"
              alt="The eternal brass akhand deep burning before the Shiva lingam in Rajarajeshwar Temple, Maheshwar"
              aspectClass="aspect-[16/10]"
              edgeFeather
              overlay={
                /* Soft breathing warm glow right over the lamp wick */
                <div
                  aria-hidden="true"
                  className="animate-flame-breath pointer-events-none absolute left-[64%] top-[44%] h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(255,196,86,0.34)_0%,rgba(217,120,25,0.12)_48%,transparent_72%)] mix-blend-screen"
                />
              }
            />
          </div>

          <div className="lg:col-span-6 lg:pl-8">
            <RevealText>
              <p className={`${eyebrowFont} text-[#D9A441]`}>{t.flame.eyebrow}</p>
            </RevealText>
            <RevealText delay={0.1}>
              <h2
                className={`mt-4 text-[#EDE6DA] ${headingFont} text-[clamp(1.85rem,3.6vw,3.15rem)]`}
              >
                {t.flame.heading}
              </h2>
            </RevealText>
            <GoldRule className="my-6 w-20" delay={0.18} />
            <RevealText delay={0.22}>
              <p className={`${bodyFont} max-w-[38rem] text-[#D8CFC0]`}>{t.flame.body}</p>
            </RevealText>

            <RevealText delay={0.3}>
              <div className="mt-7 inline-flex flex-col gap-1.5 border-l-2 border-[#D9A441] pl-5">
                <p className="font-devanagari text-xl tracking-[0.03em] text-[#D9A441] sm:text-2xl">
                  {t.flame.highlight}
                </p>
                <p
                  className={`text-sm text-[#B8A68A] ${
                    isHi ? "font-devanagari leading-[1.65]" : "font-serif-editorial italic text-base"
                  }`}
                >
                  {t.flame.highlightSub}
                </p>
              </div>
            </RevealText>

            <RevealText delay={0.36}>
              <p className={`mt-8 border-t border-[#D9A441]/15 pt-5 ${metaFont} text-[#B8A68A]`}>
                {t.flame.meta}
              </p>
            </RevealText>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-[#D9A441]/20 to-transparent" />
      </div>

      {/* IV — THE WHEEL (Full-page scroll-driven Sahastrabahu arms-closing cinema sequence) */}
      <ThousandArmsScroll locale={locale} />

      {/* V — STATUS (Full-bleed dusk Narmada canvas with architectural hairline columns) */}
      <section
        id="status"
        ref={statusRef}
        className="relative overflow-hidden bg-[#070605] py-12 sm:py-28 lg:py-40"
      >
        <motion.img
          src="/images/status-narmada.jpg"
          alt="Dusk over the temples and calm waters of the Narmada at Maheshwar"
          style={{ y: statusY }}
          loading="lazy"
          className="absolute inset-0 h-[116%] w-full -top-[8%] object-cover opacity-55 will-change-transform"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#080706] via-[#0B0A09]/68 to-[#0B0A09]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(11,10,9,0.25)_0%,rgba(6,5,4,0.85)_100%)]"
        />

        <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="max-w-3xl">
            <RevealText>
              <p className={`${eyebrowFont} text-[#D9A441]`}>{t.status.eyebrow}</p>
            </RevealText>
            <RevealText delay={0.1}>
              <h2
                className={`mt-4 text-[#EDE6DA] ${headingFont} text-[clamp(1.9rem,4vw,3.4rem)]`}
              >
                {t.status.heading}
              </h2>
            </RevealText>
          </div>

          {/* Primary 3 Columns — hairline top rules only, zero boxy SaaS card soup */}
          <div className="mt-9 grid grid-cols-1 gap-7 sm:mt-14 md:grid-cols-3 md:gap-10 lg:mt-16 lg:gap-14">
            {t.status.columns.map((col, idx) => (
              <RevealText key={col.label} delay={0.12 + idx * 0.1}>
                <GoldRule className="mb-6 w-full opacity-75" delay={0.15 + idx * 0.1} />
                <h3
                  className={`text-[#D9A441] ${
                    isHi
                      ? "font-devanagari text-lg tracking-[0.04em]"
                      : "font-cinzel text-sm tracking-[0.22em]"
                  }`}
                >
                  {col.label}
                </h3>
                <p
                  className={`mt-3.5 text-[#EDE6DA]/88 ${
                    isHi
                      ? "font-devanagari text-base leading-[1.8]"
                      : "font-serif-editorial text-xl font-light leading-[1.55]"
                  }`}
                >
                  {col.text}
                </p>
              </RevealText>
            ))}
          </div>

          {/* Secondary craft voice from DAHfA-7xRL8 Slide 6 */}
          <div className="mt-9 grid grid-cols-1 gap-6 border-t border-[#D9A441]/15 pt-7 sm:mt-14 sm:gap-8 sm:pt-10 md:grid-cols-3 md:gap-10 lg:gap-14">
            {t.status.pillars.map((pillar, idx) => (
              <RevealText key={pillar.label} delay={0.2 + idx * 0.08}>
                <h4
                  className={`text-[#B8A68A] ${
                    isHi
                      ? "font-devanagari text-sm tracking-[0.05em]"
                      : "font-ui text-[10px] font-medium uppercase tracking-[0.26em]"
                  }`}
                >
                  {pillar.label}
                </h4>
                <p
                  className={`mt-2 text-[#D8CFC0]/78 ${
                    isHi
                      ? "font-devanagari text-[15px] leading-[1.75]"
                      : "font-serif-editorial text-lg italic leading-[1.48]"
                  }`}
                >
                  {pillar.text}
                </p>
              </RevealText>
            ))}
          </div>

          <RevealText delay={0.38}>
            <p className={`mt-8 sm:mt-14 ${metaFont} text-[#D9A441]/85`}>{t.status.footnote}</p>
          </RevealText>
        </div>
      </section>
    </>
  );
}
