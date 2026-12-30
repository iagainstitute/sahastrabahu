"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { COPY, type Locale } from "@/data/content";
import { CINEMA_EASE, GoldRule, RevealText } from "./MotionPrimitives";
import { LiveAkhandDeep } from "./LiveAkhandDeep";

interface RedesignedStoryProps {
  locale: Locale;
}

export function RedesignedStory({ locale }: RedesignedStoryProps) {
  const t = COPY[locale];
  const isHi = locale === "hi";

  const statusRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: statusProgress } = useScroll({
    target: statusRef,
    offset: ["start end", "end start"],
  });
  const statusY = useTransform(statusProgress, [0, 1], [-32, 32]);

  const wheelRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: wheelProgress } = useScroll({
    target: wheelRef,
    offset: ["start end", "end start"],
  });
  const haloRotate = useTransform(wheelProgress, [0, 1], [-24, 68]);

  const headingFont = isHi
    ? "font-devanagari font-normal leading-[1.22]"
    : "font-cinzel font-normal uppercase tracking-[0.06em] leading-[1.15]";
  const bodyFont = isHi
    ? "font-devanagari text-[1.04rem] leading-[1.88] sm:text-[1.14rem]"
    : "font-serif-editorial text-[1.16rem] font-light leading-[1.68] sm:text-[1.3rem]";
  const eyebrowFont = isHi
    ? "font-devanagari text-sm tracking-[0.06em]"
    : "font-ui text-[11px] font-medium uppercase tracking-[0.28em]";
  const metaFont = isHi
    ? "font-devanagari text-xs tracking-[0.06em] sm:text-[13px]"
    : "font-ui text-[10px] font-light uppercase tracking-[0.24em] sm:text-[11px]";

  return (
    <>
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-[#D9A441]/20 to-transparent" />
      </div>

      {/* ================================================================
          SECTION II — THE CITY (Original glowing mossy rock cliff ledge)
         ================================================================ */}
      <section
        id="city"
        className="relative overflow-hidden bg-[#0B0A09] py-14 sm:py-24 lg:py-32"
      >
        {/* Subtle warm ambient glow complementing the original cliff palette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[12%] top-1/2 h-[520px] w-[520px] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(232,126,118,0.1)_0%,rgba(196,120,56,0.04)_46%,transparent_72%)]"
        />

        <div className="relative z-10 mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-8 px-5 sm:gap-10 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-12">
          <div className="order-2 lg:order-1 lg:col-span-5 lg:pr-4">
            <RevealText>
              <p className={`${eyebrowFont} text-[#D9A441]`}>{t.city.eyebrow}</p>
            </RevealText>
            <RevealText delay={0.1}>
              <h2
                className={`mt-3 text-[#EDE6DA] ${headingFont} text-[clamp(1.85rem,3.6vw,3.15rem)] sm:mt-4`}
              >
                {t.city.heading}
              </h2>
            </RevealText>
            <GoldRule className="my-5 w-20 sm:my-6" delay={0.18} />
            <RevealText delay={0.22}>
              <p className={`${bodyFont} max-w-[38rem] text-[#D8CFC0]`}>{t.city.body}</p>
            </RevealText>
            <RevealText delay={0.28}>
              <p
                className={`mt-5 border-l border-[#D9A441]/55 pl-4 text-[#EDE6DA]/82 ${
                  isHi
                    ? "font-devanagari text-base leading-[1.75]"
                    : "font-serif-editorial text-lg italic leading-[1.5]"
                }`}
              >
                {t.city.epigraph}
              </p>
            </RevealText>

            <RevealText delay={0.34}>
              <p className={`mt-7 border-t border-[#D9A441]/15 pt-5 ${metaFont} text-[#B8A68A]`}>
                {t.city.meta}
              </p>
            </RevealText>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 1.0, ease: CINEMA_EASE }}
              className="relative aspect-[16/9] w-full"
            >
              <motion.img
                src="/images/cliff-ledge-original.webp"
                alt="Glowing mossy rock ledge overhanging into darkness"
                loading="lazy"
                animate={{ y: [0, -7, 0] }}
                transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                className="h-full w-full select-none object-contain object-center will-change-transform"
              />
            </motion.div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-[#D9A441]/20 to-transparent" />
      </div>

      {/* ================================================================
          SECTION III — THE FLAME (REAL LIVING BURNING AKHAND DEEP!)
         ================================================================ */}
      <section
        id="flame"
        className="relative overflow-hidden bg-[#0B0A09] py-14 sm:py-24 lg:py-32"
      >
        <div
          aria-hidden="true"
          className="stone-surface pointer-events-none absolute inset-0 opacity-[0.12]"
        />
        {/* Warm breathing sanctum glow spilling gently onto the obsidian room */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[28%] top-1/2 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(232,148,40,0.11)_0%,transparent_66%)]"
        />

        <div className="relative z-10 mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-8 px-5 sm:gap-10 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-12">
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 1.0, ease: CINEMA_EASE }}
            >
              <LiveAkhandDeep alt="The eternal brass akhand deep burning live before the Shiva lingam in Rajarajeshwar Temple, Maheshwar" />
            </motion.div>
          </div>

          <div className="lg:col-span-5 lg:pl-2">
            <RevealText>
              <p className={`${eyebrowFont} text-[#D9A441]`}>{t.flame.eyebrow}</p>
            </RevealText>
            <RevealText delay={0.1}>
              <h2
                className={`mt-3 text-[#EDE6DA] ${headingFont} text-[clamp(1.85rem,3.6vw,3.15rem)] sm:mt-4`}
              >
                {t.flame.heading}
              </h2>
            </RevealText>
            <GoldRule className="my-5 w-20 sm:my-6" delay={0.18} />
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
              <p className={`mt-7 border-t border-[#D9A441]/15 pt-5 ${metaFont} text-[#B8A68A]`}>
                {t.flame.meta}
              </p>
            </RevealText>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-[#D9A441]/20 to-transparent" />
      </div>

      {/* ================================================================
          SECTION IV — THE WHEEL (Seamless closed 2-armed king + sacred arsenal)
         ================================================================ */}
      <section
        id="wheel"
        ref={wheelRef}
        className="relative overflow-hidden bg-[#080706] py-14 sm:py-24 lg:py-32"
      >
        {/* Faint scroll-linked sacred spokes echoing Slide 5 */}
        <motion.svg
          viewBox="0 0 600 600"
          aria-hidden="true"
          style={{ rotate: haloRotate }}
          className="pointer-events-none absolute -right-40 top-1/2 h-[640px] w-[640px] -translate-y-1/2 opacity-[0.11] will-change-transform sm:-right-28 sm:h-[780px] sm:w-[780px]"
        >
          <circle cx="300" cy="300" r="286" fill="none" stroke="#D9A441" strokeWidth="0.7" />
          <circle
            cx="300"
            cy="300"
            r="240"
            fill="none"
            stroke="#D9A441"
            strokeWidth="0.6"
            strokeDasharray="3 10"
          />
          {Array.from({ length: 24 }, (_, i) => (
            <line
              key={i}
              x1="300"
              y1="300"
              x2="300"
              y2={i % 2 === 0 ? "18" : "60"}
              stroke="#D9A441"
              strokeWidth={i % 4 === 0 ? "1.1" : "0.5"}
              transform={`rotate(${i * 15} 300 300)`}
            />
          ))}
        </motion.svg>

        <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-center gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="order-2 lg:order-1 lg:col-span-5 lg:pr-4">
              <RevealText>
                <p className={`${eyebrowFont} text-[#D9A441]`}>{t.wheel.eyebrow}</p>
              </RevealText>
              <RevealText delay={0.1}>
                <h2
                  className={`mt-3 text-[#EDE6DA] ${headingFont} text-[clamp(1.85rem,3.6vw,3.15rem)] sm:mt-4`}
                >
                  {t.wheel.heading}
                </h2>
              </RevealText>
              <GoldRule className="my-5 w-20 sm:my-6" delay={0.18} />
              <RevealText delay={0.22}>
                <p className={`${bodyFont} max-w-[38rem] text-[#D8CFC0]`}>{t.wheel.body}</p>
              </RevealText>
              <RevealText delay={0.28}>
                <p
                  className={`mt-5 text-[#B8A68A] ${
                    isHi
                      ? "font-devanagari text-base leading-[1.75]"
                      : "font-serif-editorial text-lg italic leading-[1.5]"
                  }`}
                >
                  {t.wheel.question}
                </p>
              </RevealText>

              <RevealText delay={0.34}>
                <blockquote className="mt-7 border-t border-[#D9A441]/25 pt-6">
                  <p className="font-devanagari text-[1.35rem] leading-[1.52] text-[#D9A441] sm:text-[1.6rem]">
                    “{t.wheel.quoteDevanagari}”
                  </p>
                  {locale === "en" && (
                    <footer className="font-serif-editorial mt-2.5 text-lg italic text-[#EDE6DA]/92 sm:text-xl">
                      {t.wheel.quoteEn}
                    </footer>
                  )}
                </blockquote>
              </RevealText>
            </div>

            <div className="order-1 lg:order-2 lg:col-span-7">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 1.0, ease: CINEMA_EASE }}
                className="group relative aspect-[1376/768] overflow-hidden bg-[#070605]"
              >
                <img
                  src="/images/the-wheel-closed.jpg"
                  alt="Sahastrabahu standing calm in the Narmada — a thousand arms united into one wheel"
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_44%,rgba(8,7,6,0.74)_90%,#080706_100%)]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 border border-[#D9A441]/14"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-3 h-4 w-4 border-l border-t border-[#D9A441]/55"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b border-r border-[#D9A441]/55"
                />
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          SECTION V — STATUS (Full-bleed dusk Narmada + ghats silhouette)
         ================================================================ */}
      <section
        id="status"
        ref={statusRef}
        className="relative overflow-hidden bg-[#070605] pb-8 pt-14 sm:pb-10 sm:pt-24 lg:pb-10 lg:pt-28"
      >
        <motion.img
          src="/images/status-narmada.jpg"
          alt="Dusk over the temples and calm waters of the Narmada at Maheshwar"
          style={{ y: statusY }}
          loading="lazy"
          className="absolute -top-[8%] inset-x-0 h-[116%] w-full object-cover opacity-52 will-change-transform"
        />
        <img
          src="/images/hero-ghats.jpg"
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[24%_center] opacity-[0.22] mix-blend-lighten"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#080706] via-[#0B0A09]/68 to-[#0B0A09]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(11,10,9,0.2)_0%,rgba(6,5,4,0.84)_100%)]"
        />

        <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="max-w-3xl">
            <RevealText>
              <p className={`${eyebrowFont} text-[#D9A441]`}>{t.status.eyebrow}</p>
            </RevealText>
            <RevealText delay={0.1}>
              <h2
                className={`mt-3 text-[#EDE6DA] ${headingFont} text-[clamp(1.9rem,4vw,3.4rem)] sm:mt-4`}
              >
                {t.status.heading}
              </h2>
            </RevealText>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 sm:mt-14 md:grid-cols-3 md:gap-10 lg:mt-16 lg:gap-14">
            {t.status.columns.map((col, idx) => (
              <RevealText key={col.label} delay={0.12 + idx * 0.1}>
                <GoldRule className="mb-5 w-full opacity-75 sm:mb-6" delay={0.15 + idx * 0.1} />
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
                  className={`mt-3 text-[#EDE6DA]/88 sm:mt-3.5 ${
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

          <div className="mt-10 grid grid-cols-1 gap-6 border-t border-[#D9A441]/15 pt-8 sm:mt-14 sm:gap-8 sm:pt-10 md:grid-cols-3 md:gap-10 lg:gap-14">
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
            <p className={`mt-9 sm:mt-14 ${metaFont} text-[#D9A441]/85`}>{t.status.footnote}</p>
          </RevealText>
        </div>
      </section>
    </>
  );
}
