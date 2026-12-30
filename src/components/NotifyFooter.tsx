"use client";

import { useEffect, useRef, useState, type PointerEvent, type RefObject } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { X } from "lucide-react";
import { COPY, type Locale } from "@/data/content";
import { CINEMA_EASE, GoldRule, RevealText } from "./MotionPrimitives";
import { EmberCanvas } from "./EmberCanvas";
import { ParchmentGlobeDispatch } from "./ParchmentGlobeDispatch";

interface NotifyFooterProps {
  locale: Locale;
  emailInputRef: RefObject<HTMLInputElement | null>;
}

type ModalKey = "privacy" | "contact" | "credits" | null;

const SOCIALS = [
  { label: "INSTAGRAM", href: "#notify" },
  { label: "YOUTUBE", href: "#notify" },
  { label: "FACEBOOK", href: "#notify" },
  { label: "X", href: "#notify" },
];

export function NotifyFooter({ locale, emailInputRef }: NotifyFooterProps) {
  const t = COPY[locale];
  const isHi = locale === "hi";
  const [openModal, setOpenModal] = useState<ModalKey>(null);
  const footerRef = useRef<HTMLElement | null>(null);
  const wordmarkRef = useRef<HTMLDivElement | null>(null);
  const [spot, setSpot] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 45,
    active: false,
  });

  const { scrollYProgress: footerProgress } = useScroll({
    target: footerRef,
    offset: ["start end", "end end"],
  });
  const monumentY = useTransform(footerProgress, [0, 1], [54, 0]);
  const monumentOpacity = useTransform(footerProgress, [0, 0.7, 1], [0.28, 0.85, 1]);

  const handleWordmarkMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setSpot({ x, y, active: true });
  };

  useEffect(() => {
    if (!openModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenModal(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openModal]);

  return (
    <>
      {/* VI — COMING SOON */}
      <section
        id="notify"
        className="relative overflow-x-clip bg-[#070605] pb-12 pt-0 sm:pb-24 sm:pt-0 lg:pb-32 lg:pt-0"
      >
        <img
          src="/images/notify-diyas.jpg"
          alt="A row of earthen diyas glowing softly on ancient stone steps"
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-50"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0B0A09] via-[#0B0A09]/68 to-[#060504]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(217,140,35,0.12)_0%,rgba(6,5,4,0.88)_74%)]"
        />
        <EmberCanvas density="section" className="absolute inset-0 h-full w-full opacity-75" />

        {/* Full-bleed edge-to-edge connection artwork nestled tightly beneath Status */}
        {/* <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 1.0, ease: CINEMA_EASE }}
          className="pointer-events-none relative z-10 -mt-2 -mb-2 w-full sm:-mt-8 sm:-mb-8 lg:-mt-14 lg:-mb-12"
        >
          <img
            src="/images/connection.webp"
            alt="Two mossy flowering hands reaching out across darkness, joined by glowing threads of light"
            loading="lazy"
            className="block h-auto w-full select-none object-cover object-center"
          />
        </motion.div> */}

        <div className="relative z-10 mx-auto max-w-4xl px-5 text-center sm:px-8">
          <RevealText>
            <p
              className={`text-[#D9A441] ${isHi
                ? "font-devanagari text-sm tracking-[0.06em]"
                : "font-ui text-[11px] font-medium uppercase tracking-[0.3em]"
                }`}
            >
              {t.notify.eyebrow}
            </p>
          </RevealText>

          <RevealText delay={0.1}>
            <h2
              className={`mt-4 text-balance text-[#EDE6DA] ${isHi
                ? "font-devanagari text-[clamp(2rem,5vw,3.35rem)] leading-[1.22]"
                : "font-cinzel text-[clamp(1.85rem,4.1vw,3.25rem)] uppercase tracking-[0.08em] leading-[1.16]"
                }`}
            >
              {t.notify.heading}
            </h2>
          </RevealText>

          <GoldRule centered className="my-4 w-24 sm:my-6" delay={0.16} />

          <RevealText delay={0.2}>
            <p
              className={`mx-auto max-w-xl text-[#D8CFC0] ${isHi
                ? "font-devanagari text-base leading-[1.85] sm:text-lg"
                : "font-serif-editorial text-xl font-light leading-[1.6] sm:text-[1.35rem]"
                }`}
            >
              {t.notify.body}
            </p>
          </RevealText>

          {/* Interactive Ancient Bhojpatra Scroll + Obsidian Globe + Shiva Blessing Dispatch */}
          <RevealText delay={0.24}>
            <ParchmentGlobeDispatch locale={locale} emailInputRef={emailInputRef} />
          </RevealText>

          {/* Social row */}
          {/* <RevealText delay={0.36}>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-[#D9A441]/15 pt-6 sm:mt-14 sm:pt-7">
              <span
                className={`text-[#B8A68A]/80 ${isHi
                  ? "font-devanagari text-xs tracking-[0.05em]"
                  : "font-ui text-[10px] font-light uppercase tracking-[0.24em]"
                  }`}
              >
                {t.notify.followLabel}
              </span>
              <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
                {SOCIALS.map((social, idx) => (
                  <span key={social.label} className="inline-flex items-center gap-3">
                    <a
                      href={social.href}
                      onClick={(e) => {
                        e.preventDefault();
                        emailInputRef.current?.focus();
                      }}
                      title={`${social.label} — Coming soon`}
                      className="font-ui text-[10px] tracking-[0.22em] text-[#EDE6DA]/80 transition-colors duration-300 hover:text-[#D9A441] sm:text-[11px]"
                    >
                      {social.label}
                    </a>
                    {idx < SOCIALS.length - 1 && (
                      <span aria-hidden="true" className="text-[#D9A441]/40">
                        ·
                      </span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          </RevealText> */}
        </div>
      </section>

      {/* FOOTER */}
      <footer
        ref={footerRef}
        className="relative overflow-hidden border-t border-[#D9A441]/15 bg-[#050403] pt-11 sm:pt-20 lg:pt-24"
      >
        {/* Subtle stone texture depth across the obsidian footer */}
        <div
          aria-hidden="true"
          className="stone-surface pointer-events-none absolute inset-0 opacity-[0.07]"
        />

        <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          {/* Upper architectural 3-column editorial lockup */}
          <div className="grid grid-cols-1 items-center gap-10 text-center md:grid-cols-3 md:items-start md:text-left">
            {/* Left — Production Identity */}
            <div className="flex flex-col items-center md:items-start">
              <p
                className={`text-[#EDE6DA] ${isHi
                  ? "font-devanagari text-2xl tracking-[0.04em]"
                  : "font-cinzel text-lg tracking-[0.26em] sm:text-xl"
                  }`}
              >
                {t.footer.wordmark}
              </p>
              <p
                className={`mt-2 text-[#B8A68A] ${isHi
                  ? "font-devanagari text-xs tracking-[0.06em]"
                  : "font-ui text-[10px] font-light uppercase tracking-[0.26em]"
                  }`}
              >
                {t.footer.production}
              </p>
              <a
                href="mailto:info@kraftcreation.com"
                className={`mt-5 text-[#D8CFC0]/80 transition-colors duration-300 hover:text-[#D9A441] ${isHi
                  ? "font-devanagari text-sm"
                  : "font-ui text-xs font-light tracking-[0.1em]"
                  }`}
              >
                {t.footer.location}
              </a>
              <p
                className={`mt-3 text-[#D9A441]/70 ${isHi
                  ? "font-devanagari text-xs tracking-[0.08em]"
                  : "font-ui text-[10px] font-light uppercase tracking-[0.34em]"
                  }`}
              >
                {t.footer.tagline}
              </p>
            </div>

            {/* Center — Official Kraft Creation KC Logo */}
            <div className="flex items-center justify-center md:pt-1">
              <img
                src="/images/kc-logo.png"
                alt="Kraft Creation — Reality Re-Engineered"
                className="h-24 w-auto opacity-90 transition-opacity duration-500 hover:opacity-100 sm:h-[104px]"
              />
            </div>

            {/* Right — Chapters & Legal */}
            <div className="flex flex-col items-center gap-6 md:items-end md:text-right">
              <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 md:max-w-[260px] md:justify-end">
                {t.chapters.map((chapter) => (
                  <a
                    key={chapter.id}
                    href={`#${chapter.id}`}
                    className={`group inline-flex items-center gap-1.5 text-[#B8A68A]/80 transition-colors duration-300 hover:text-[#EDE6DA] ${isHi
                      ? "font-devanagari text-xs tracking-[0.04em]"
                      : "font-ui text-[10px] font-light uppercase tracking-[0.2em]"
                      }`}
                  >
                    <span className="font-cinzel text-[10px] text-[#D9A441]/70 group-hover:text-[#D9A441]">
                      {chapter.num}
                    </span>
                    <span>{chapter.label}</span>
                  </a>
                ))}
              </div>

              <div className="flex items-center gap-5">
                {(["privacy", "contact", "credits"] as const).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setOpenModal(key)}
                    className={`cursor-pointer transition-colors duration-300 hover:text-[#D9A441] ${isHi
                      ? "font-devanagari text-xs text-[#B8A68A]/80"
                      : "font-ui text-[11px] font-light tracking-[0.08em] text-[#B8A68A]/80"
                      }`}
                  >
                    {t.footer.links[key]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Hairline antique-gold divider & copyright line */}
          <div className="mt-9 border-t border-[#D9A441]/15 pt-5 text-center sm:mt-16 sm:pt-7">
            <p
              className={`text-[#B8A68A]/70 ${isHi
                ? "font-devanagari text-xs"
                : "font-ui text-[11px] font-light tracking-[0.06em]"
                }`}
            >
              {t.footer.copyright}
            </p>
          </div>
        </div>

        {/* Monumental Edge-to-Edge Carved Obsidian Wordmark (inspired by reference footer) */}
        <div
          ref={wordmarkRef}
          onPointerMove={handleWordmarkMove}
          onPointerLeave={() => setSpot((s) => ({ ...s, active: false }))}
          aria-hidden="true"
          className="relative mt-4 w-full select-none overflow-hidden px-2 pt-2 sm:mt-8 sm:px-4"
        >
          {/* Ambient warm glow rising subtly behind the carved letters */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-[radial-gradient(ellipse_at_50%_100%,rgba(217,164,65,0.14)_0%,transparent_72%)] sm:h-40" />

          <motion.div
            style={{ y: monumentY, opacity: monumentOpacity }}
            className="relative flex w-full justify-center will-change-transform"
          >
            {/* Base embossed obsidian-to-gold relief wordmark */}
            <span
              className={`block w-full whitespace-nowrap text-center ${isHi
                ? "font-devanagari pb-3 text-[clamp(3rem,13.6vw,13rem)] font-normal leading-[1.2] tracking-[0.02em] sm:-mb-[0.1em] sm:pb-0"
                : "font-cinzel pb-2 text-[clamp(2.2rem,9.95vw,11.6rem)] font-medium uppercase leading-[0.94] tracking-[0.04em] sm:-mb-[0.12em] sm:pb-0 sm:leading-[0.9]"
                } bg-gradient-to-b from-[#EDE6DA]/28 via-[#D9A441]/18 to-transparent bg-clip-text text-transparent drop-shadow-[0_-1px_0_rgba(217,164,65,0.22)]`}
            >
              {isHi ? "सहस्त्रबाहु" : "SAHASTRABAHU"}
            </span>

            {/* Interactive diya torchlight layer revealed under cursor on desktop */}
            <span
              style={{
                opacity: spot.active ? 1 : 0,
                WebkitMaskImage: `radial-gradient(300px circle at ${spot.x}% ${spot.y}%, black 0%, rgba(0,0,0,0.48) 45%, transparent 78%)`,
                maskImage: `radial-gradient(300px circle at ${spot.x}% ${spot.y}%, black 0%, rgba(0,0,0,0.48) 45%, transparent 78%)`,
              }}
              className={`pointer-events-none absolute inset-0 block w-full whitespace-nowrap text-center transition-opacity duration-500 ${isHi
                ? "font-devanagari pb-3 text-[clamp(3rem,13.6vw,13rem)] font-normal leading-[1.2] tracking-[0.02em] sm:-mb-[0.1em] sm:pb-0"
                : "font-cinzel pb-2 text-[clamp(2.2rem,9.95vw,11.6rem)] font-medium uppercase leading-[0.94] tracking-[0.04em] sm:-mb-[0.12em] sm:pb-0 sm:leading-[0.9]"
                } bg-gradient-to-b from-[#F2C464]/90 via-[#D9A441]/55 to-transparent bg-clip-text text-transparent`}
            >
              {isHi ? "सहस्त्रबाहु" : "SAHASTRABAHU"}
            </span>
          </motion.div>

          {/* Subtle bottom obsidian dissolve grounding the submerged baseline */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-[#050403] via-[#050403]/45 to-transparent sm:h-12" />
        </div>
      </footer>

      {/* Obsidian Info Modal */}
      <AnimatePresence>
        {openModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-5 backdrop-blur-sm"
            onClick={() => setOpenModal(null)}
            role="dialog"
            aria-modal="true"
            aria-label={t.footer.modals[openModal].title}
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.32, ease: CINEMA_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md border border-[#D9A441]/35 bg-[#0E0C0A] p-7 text-left shadow-[0_32px_80px_rgba(0,0,0,0.9)] sm:p-8"
            >
              <button
                type="button"
                onClick={() => setOpenModal(null)}
                aria-label="Close"
                className="absolute right-4 top-4 cursor-pointer p-1 text-[#B8A68A] transition-colors hover:text-[#D9A441]"
              >
                <X className="h-5 w-5" />
              </button>
              <h3
                className={`text-[#EDE6DA] ${isHi
                  ? "font-devanagari text-xl"
                  : "font-cinzel text-lg uppercase tracking-[0.14em]"
                  }`}
              >
                {t.footer.modals[openModal].title}
              </h3>
              <div className="my-4 h-px w-12 bg-[#D9A441]" />
              <p
                className={`whitespace-pre-line text-[#D8CFC0]/90 ${isHi
                  ? "font-devanagari text-base leading-[1.8]"
                  : "font-serif-editorial text-lg leading-[1.6]"
                  }`}
              >
                {t.footer.modals[openModal].body}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
