"use client";

import { useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { COPY, type Locale } from "@/data/content";

interface HeaderProps {
  locale: Locale;
  onLocaleChange: (next: Locale) => void;
  onNotifyClick: () => void;
}

export function Header({ locale, onLocaleChange, onNotifyClick }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    restDelta: 0.001,
  });

  const t = COPY[locale];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 56);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-[#0B0A09]/92 backdrop-blur-md shadow-[0_12px_40px_rgba(0,0,0,0.65)]"
          : "bg-gradient-to-b from-[#070605]/90 via-[#070605]/45 to-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:h-[74px] sm:px-8 lg:px-12">
        {/* Wordmark */}
        <a
          href="#top"
          className="group flex shrink-0 items-center gap-2.5 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D9A441]"
          aria-label="Sahastrabahu Home"
        >
          <span
            aria-hidden="true"
            className="hidden h-2 w-2 rotate-45 border border-[#D9A441]/80 bg-[#D9A441]/25 transition-transform duration-500 group-hover:rotate-90 sm:inline-block"
          />
          <span
            className={`text-[#EDE6DA] transition-colors duration-300 group-hover:text-[#D9A441] ${
              locale === "hi"
                ? "font-devanagari text-xl tracking-[0.04em] sm:text-2xl"
                : "font-cinzel text-[13px] font-medium tracking-[0.26em] sm:text-[15px] sm:tracking-[0.32em]"
            }`}
          >
            {t.brand}
          </span>
        </a>

        {/* Desktop chapter anchors */}
        <nav
          aria-label="Chapters"
          className="hidden items-center gap-6 xl:flex"
        >
          {t.chapters.slice(0, 5).map((chapter) => (
            <a
              key={chapter.id}
              href={`#${chapter.id}`}
              className="group flex items-center gap-1.5 font-ui text-[10px] font-light uppercase tracking-[0.22em] text-[#B8A68A] transition-colors duration-300 hover:text-[#EDE6DA]"
            >
              <span className="font-cinzel text-[10px] text-[#D9A441]/75 group-hover:text-[#D9A441]">
                {chapter.num}
              </span>
              <span>{chapter.label}</span>
            </a>
          ))}
        </nav>

        {/* Controls */}
        <div className="flex shrink-0 items-center gap-3 sm:gap-5">
          {/* Bilingual switcher */}
          <div
            role="group"
            aria-label="Language switcher"
            className="flex items-center gap-1 font-ui text-[11px] tracking-[0.14em]"
          >
            <button
              type="button"
              onClick={() => onLocaleChange("en")}
              className={`px-1 py-1 transition-colors duration-200 ${
                locale === "en"
                  ? "text-[#D9A441]"
                  : "text-[#B8A68A]/70 hover:text-[#EDE6DA]"
              }`}
              aria-pressed={locale === "en"}
            >
              EN
            </button>
            <span aria-hidden="true" className="text-[#B8A68A]/40">
              /
            </span>
            <button
              type="button"
              onClick={() => onLocaleChange("hi")}
              className={`font-devanagari px-1 py-1 text-[13px] transition-colors duration-200 ${
                locale === "hi"
                  ? "text-[#D9A441]"
                  : "text-[#B8A68A]/70 hover:text-[#EDE6DA]"
              }`}
              aria-pressed={locale === "hi"}
            >
              हिं
            </button>
          </div>

          <button
            type="button"
            onClick={onNotifyClick}
            className={`cursor-pointer whitespace-nowrap bg-[#D9A441] px-3.5 py-2 text-[#0B0A09] transition-all duration-300 hover:bg-[#F2C464] active:scale-[0.98] sm:px-5 sm:py-2.5 ${
              locale === "hi"
                ? "font-devanagari text-[13px] font-normal tracking-[0.04em]"
                : "font-ui text-[10px] font-semibold uppercase tracking-[0.2em] sm:text-[11px]"
            }`}
          >
            {t.notifyCta}
          </button>
        </div>
      </div>

      {/* Hairline border + live scroll progress indicator */}
      <div
        aria-hidden="true"
        className={`relative h-px w-full transition-opacity duration-500 ${
          scrolled ? "opacity-100" : "opacity-0"
        } bg-[#D9A441]/15`}
      >
        <motion.div
          style={{ scaleX: smoothProgress }}
          className="h-full w-full origin-left bg-gradient-to-r from-[#7C5B22] via-[#D9A441] to-[#F2C464]"
        />
      </div>
    </header>
  );
}
