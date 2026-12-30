"use client";

import { useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

export const CINEMA_EASE = [0.22, 1, 0.36, 1] as const;

interface RevealTextProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export function RevealText({
  children,
  className = "",
  delay = 0,
  y = 24,
}: RevealTextProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.85, delay, ease: CINEMA_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface GoldRuleProps {
  className?: string;
  delay?: number;
  centered?: boolean;
}

export function GoldRule({
  className = "w-16",
  delay = 0.1,
  centered = false,
}: GoldRuleProps) {
  return (
    <motion.div
      aria-hidden="true"
      initial={{ scaleX: 0, opacity: 0.25 }}
      whileInView={{ scaleX: 1, opacity: 1 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 1.0, delay, ease: CINEMA_EASE }}
      className={`h-px bg-gradient-to-r from-[#D9A441] via-[#F2C464]/80 to-transparent ${
        centered ? "mx-auto origin-center via-[#D9A441] from-transparent to-transparent" : "origin-left"
      } ${className}`}
    />
  );
}

interface ParallaxFrameProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  aspectClass?: string;
  objectPosition?: string;
  overlay?: ReactNode;
  range?: number;
  priority?: boolean;
  edgeFeather?: boolean;
}

export function ParallaxFrame({
  src,
  alt,
  className = "",
  imgClassName = "",
  aspectClass = "aspect-[16/10]",
  objectPosition = "object-center",
  overlay,
  range = 24,
  edgeFeather = false,
}: ParallaxFrameProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [-range, range]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.09, 1.04, 1.09]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 1.0, ease: CINEMA_EASE }}
      className={`group relative overflow-hidden bg-[#0B0A09] ${aspectClass} ${className}`}
    >
      <motion.img
        src={src}
        alt={alt}
        loading="lazy"
        style={{ y, scale }}
        className={`h-full w-full object-cover will-change-transform ${objectPosition} ${imgClassName}`}
      />
      {/* Subtle theatrical vignette melting edges seamlessly into obsidian */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${
          edgeFeather
            ? "bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(11,10,9,0.72)_86%,#0B0A09_100%)]"
            : "bg-[radial-gradient(ellipse_at_center,transparent_48%,rgba(5,4,3,0.58)_100%)]"
        }`}
      />
      {edgeFeather && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0B0A09] via-[#0B0A09]/45 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#0B0A09]/80 to-transparent"
          />
        </>
      )}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-colors duration-700 ${
          edgeFeather
            ? "border border-[#D9A441]/10 group-hover:border-[#D9A441]/25"
            : "border border-[#D9A441]/15 group-hover:border-[#D9A441]/30"
        }`}
      />
      {/* Antique hairline corner ticks */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-3 h-4 w-4 border-l border-t border-[#D9A441]/50"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b border-r border-[#D9A441]/50"
      />
      {overlay}
    </motion.div>
  );
}
