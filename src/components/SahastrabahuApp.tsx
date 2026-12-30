"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MotionConfig } from "framer-motion";
import type { Locale } from "@/data/content";
import { Header } from "./Header";
import { SahastrabahuCinemaJourney } from "./SahastrabahuCinemaJourney";
import { NotifyFooter } from "./NotifyFooter";

export function SahastrabahuApp() {
  const [locale, setLocale] = useState<Locale>("en");
  const emailInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("sahastrabahu_locale");
      if (saved === "hi" || saved === "en") setLocale(saved);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);


  const handleLocaleChange = useCallback((next: Locale) => {
    setLocale(next);
    try {
      window.localStorage.setItem("sahastrabahu_locale", next);
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleNotifyClick = useCallback(() => {
    const el = document.getElementById("notify");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      window.setTimeout(() => {
        emailInputRef.current?.focus({ preventScroll: true });
      }, 650);
    }
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen w-full bg-[#0B0A09] text-[#D8CFC0]">
        {/* Persistent whisper-quiet 35mm cinema film grain */}
        <div
          aria-hidden="true"
          className="film-grain pointer-events-none fixed inset-0 z-[60] opacity-[0.032]"
        />

        <Header
          locale={locale}
          onLocaleChange={handleLocaleChange}
          onNotifyClick={handleNotifyClick}
        />

        <main>
          <SahastrabahuCinemaJourney locale={locale} onNotifyClick={handleNotifyClick} />
          <NotifyFooter locale={locale} emailInputRef={emailInputRef} />
        </main>
      </div>
    </MotionConfig>
  );
}
