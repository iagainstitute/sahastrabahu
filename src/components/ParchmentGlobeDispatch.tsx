"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type PointerEvent,
  type RefObject,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { geoGraticule10, geoOrthographic, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import type { FeatureCollection, Geometry } from "geojson";
import worldAtlas from "world-atlas/countries-110m.json";
import { Check, MapPin, RotateCcw, Send } from "lucide-react";
import { COPY, type Locale } from "@/data/content";
import { CINEMA_EASE } from "./MotionPrimitives";

interface ParchmentGlobeDispatchProps {
  locale: Locale;
  emailInputRef: RefObject<HTMLInputElement | null>;
}

type DispatchPhase = "idle" | "folding" | "flying" | "delivered";

// Maheshwar (Rajarajeshwar Temple / ancient Mahishmati), Madhya Pradesh
const MAHESHWAR: [number, number] = [75.588, 22.177];
const INDIA_ISO_NUMERIC = "356";

// Sacred regional & major glowing ember cities for subtle nocturnal earth life
const SACRED_CITIES: Array<{ coords: [number, number]; intensity: number }> = [
  { coords: [75.588, 22.177], intensity: 1.0 }, // Maheshwar
  { coords: [75.857, 22.719], intensity: 0.78 }, // Indore
  { coords: [75.784, 23.176], intensity: 0.75 }, // Ujjain
  { coords: [82.973, 25.317], intensity: 0.68 }, // Varanasi
  { coords: [72.877, 19.076], intensity: 0.62 }, // Mumbai
  { coords: [77.209, 28.613], intensity: 0.68 }, // Delhi
  { coords: [77.594, 12.971], intensity: 0.52 }, // Bengaluru
  { coords: [88.363, 22.572], intensity: 0.52 }, // Kolkata
  { coords: [79.861, 6.927], intensity: 0.42 }, // Colombo
  { coords: [55.27, 25.204], intensity: 0.45 }, // Dubai
  { coords: [31.235, 30.044], intensity: 0.42 }, // Cairo
  { coords: [28.978, 41.008], intensity: 0.36 }, // Istanbul
  { coords: [12.496, 41.902], intensity: 0.34 }, // Rome
  { coords: [39.826, 21.389], intensity: 0.35 }, // Western Arabia
  { coords: [100.501, 13.756], intensity: 0.36 }, // Bangkok
  { coords: [103.819, 1.352], intensity: 0.38 }, // Singapore
];

// Target globe rotation so Maheshwar faces gently forward in the upper-mid frame
const TARGET_ROTATION: [number, number] = [-MAHESHWAR[0], -19.5];
const START_ROTATION: [number, number] = [-42, -24];

const topology = worldAtlas as unknown as Topology<{
  countries: GeometryCollection<{ name?: string }>;
}>;
const countriesData = feature(
  topology,
  topology.objects.countries
) as FeatureCollection<Geometry>;
const graticuleData = geoGraticule10();

const FOLD_MS = 620;
const FLY_MS = 3200;
const STORAGE_KEY = "sahastrabahu_waitlist_history";

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function shortestAngleLerp(start: number, end: number, t: number) {
  let diff = ((end - start + 540) % 360) - 180;
  return start + diff * t;
}

export function ParchmentGlobeDispatch({
  locale,
  emailInputRef,
}: ParchmentGlobeDispatchProps) {
  const t = COPY[locale];
  const isHi = locale === "hi";

  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [phase, setPhase] = useState<DispatchPhase>("idle");
  const [lastSentEmail, setLastSentEmail] = useState<string | null>(null);
  const [lastSentMessage, setLastSentMessage] = useState("");
  const [pinPos, setPinPos] = useState<{ x: number; y: number; visible: boolean }>({
    x: 0.5,
    y: 0.48,
    visible: true,
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);

  // Live animation state held in refs for smooth 60fps canvas rendering without React re-renders
  const rotRef = useRef<[number, number]>([...START_ROTATION]);
  const phaseRef = useRef<DispatchPhase>("idle");
  const flightStartRef = useRef<number>(0);
  const deliveredAtRef = useRef<number>(0);
  const flightFromRotRef = useRef<[number, number]>([...START_ROTATION]);
  const isDraggingRef = useRef(false);
  const velRef = useRef<{ vx: number; vy: number }>({ vx: 0, vy: 0 });
  const lastMoveRef = useRef<{ x: number; y: number; t: number }>({ x: 0, y: 0, t: 0 });
  const userSpunInDeliveredRef = useRef(false);
  const dragStartRef = useRef<{ x: number; y: number; r0: number; r1: number; locked: boolean; isMouse: boolean }>({
    x: 0,
    y: 0,
    r0: 0,
    r1: 0,
    locked: false,
    isMouse: false,
  });
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  // Preload Shiva blessing apparition image so reveal has zero flash
  useEffect(() => {
    const img = new window.Image();
    img.src = "/images/shiva-blessing.jpg";
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = mq.matches;

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const list = JSON.parse(raw);
        if (Array.isArray(list) && list.length > 0 && typeof list[list.length - 1] === "string") {
          setLastSentEmail(list[list.length - 1]);
        }
      } else {
        const legacy = window.localStorage.getItem("sahastrabahu_waitlist_email");
        if (legacy) setLastSentEmail(legacy);
      }
    } catch {
      // ignore storage errors
    }

    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  // 60fps real-geography orthographic obsidian & antique-gold globe canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let width = 0;
    let height = 0;
    let isVisible = true;
    let lastPinSync = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    observer.observe(canvas);
    window.addEventListener("resize", resize, { passive: true });

    const projection = geoOrthographic().clipAngle(90);
    const pathGen = geoPath(projection, ctx);

    // Draw an origami-style folded ancient parchment scroll dart oriented along (dx, dy)
    const drawFoldedScrollDart = (
      x: number,
      y: number,
      angle: number,
      scale: number,
      glowAlpha: number
    ) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.scale(scale, scale);

      // Soft warm golden trailing aura
      const aura = ctx.createRadialGradient(0, 0, 0, 0, 0, 26);
      aura.addColorStop(0, `rgba(242, 196, 100, ${0.62 * glowAlpha})`);
      aura.addColorStop(0.5, `rgba(217, 164, 65, ${0.22 * glowAlpha})`);
      aura.addColorStop(1, "rgba(217, 164, 65, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.fill();

      // Upper aged parchment wing (#EDE6DA -> warm antique gold-parchment)
      ctx.beginPath();
      ctx.moveTo(15, 0);
      ctx.lineTo(-13, -10.5);
      ctx.lineTo(-6.5, 0);
      ctx.closePath();
      ctx.fillStyle = "#EDE0C4";
      ctx.fill();
      ctx.strokeStyle = "rgba(124, 91, 34, 0.7)";
      ctx.lineWidth = 0.8;
      ctx.stroke();

      // Lower folded shadow wing
      ctx.beginPath();
      ctx.moveTo(15, 0);
      ctx.lineTo(-13, 10.5);
      ctx.lineTo(-6.5, 0);
      ctx.closePath();
      ctx.fillStyle = "#C7AA74";
      ctx.fill();
      ctx.strokeStyle = "rgba(92, 65, 22, 0.75)";
      ctx.lineWidth = 0.8;
      ctx.stroke();

      // Center crease keel
      ctx.beginPath();
      ctx.moveTo(15, 0);
      ctx.lineTo(-8, -2.5);
      ctx.lineTo(-6.5, 0);
      ctx.closePath();
      ctx.fillStyle = "#A3824A";
      ctx.fill();

      // Tiny glowing crimson-gold wax seal dot at the center fold
      ctx.beginPath();
      ctx.arc(1.5, 0, 2.3, 0, Math.PI * 2);
      ctx.fillStyle = "#D9A441";
      ctx.fill();
      ctx.strokeStyle = "#5C2A14";
      ctx.lineWidth = 0.75;
      ctx.stroke();

      ctx.restore();
    };

    const draw = (now: number) => {
      if (isVisible) {
        ctx.clearRect(0, 0, width, height);

        const cx = width / 2;
        // Center globe cleanly in the lower band so Lord Shiva's distant blessing silhouette shines unmistakably above the curved horizon
        const isSmall = width < 480;
        const radius = Math.min(width * (isSmall ? 0.33 : 0.23), isSmall ? 130 : 158);
        const cy = height - radius * (isSmall ? 0.62 : 0.64);

        // Update globe rotation depending on phase (with silky friction momentum!)
        const currentPhase = phaseRef.current;
        if (currentPhase === "flying") {
          velRef.current = { vx: 0, vy: 0 };
          const rawP = Math.min(1, (now - flightStartRef.current) / FLY_MS);
          const eased = easeInOutCubic(rawP);
          rotRef.current = [
            shortestAngleLerp(flightFromRotRef.current[0], TARGET_ROTATION[0], eased),
            lerp(flightFromRotRef.current[1], TARGET_ROTATION[1], eased),
          ];
        } else if (isDraggingRef.current) {
          // User directly drives rotation — zero tug-of-war
        } else if (Math.abs(velRef.current.vx) > 0.015 || Math.abs(velRef.current.vy) > 0.015) {
          // Smooth ball-bearing inertia coasting after release
          rotRef.current = [
            rotRef.current[0] + velRef.current.vx,
            Math.max(-68, Math.min(68, rotRef.current[1] + velRef.current.vy)),
          ];
          velRef.current = {
            vx: velRef.current.vx * 0.945,
            vy: velRef.current.vy * 0.935,
          };
        } else if (currentPhase === "delivered" && !userSpunInDeliveredRef.current) {
          // Gentle subtle resting breath around Maheshwar only if user hasn't taken manual control
          const dtSec = (now - deliveredAtRef.current) * 0.00022;
          rotRef.current = [
            TARGET_ROTATION[0] + Math.sin(dtSec) * 2.5,
            TARGET_ROTATION[1] + Math.cos(dtSec * 0.8) * 1.0,
          ];
        } else if (currentPhase !== "delivered" && !reducedMotionRef.current) {
          // Quiet idle orbital drift when resting
          rotRef.current = [rotRef.current[0] - 0.06, rotRef.current[1]];
        }

        projection.translate([cx, cy]).scale(radius).rotate([rotRef.current[0], rotRef.current[1], 0]);

        // Precompute TRUE 3D full-revolution orbit coordinates around the Earth before drawing sphere
        // (so segments with z < 0 pass cleanly BEHIND the globe, then emerge back in FRONT to land on Maheshwar!)
        const mPtPre = projection(MAHESHWAR);
        type OrbitPoint = { x: number; y: number; z: number; scale: number; s: number };
        const orbitPointAt = (s: number): OrbitPoint => {
          const endX = mPtPre ? mPtPre[0] : cx;
          const endY = mPtPre ? mPtPre[1] : cy - radius * 0.1;
          // Direct smooth circular orbit starting right in front-center of the globe (theta = PI/2),
          // sweeping immediately front (+Z) -> right rim (+X) -> behind (-Z) -> left rim (-X) -> spiral into Maheshwar!
          const angle = Math.PI / 2 - s * Math.PI * 2.12;
          const tiltRad = -0.32;
          const orbitRadius = radius * lerp(1.24, 1.18, s);
          const ox = Math.cos(angle) * orbitRadius;
          const oyFlat = Math.sin(angle) * orbitRadius * 0.28;
          const oz = Math.sin(angle) * orbitRadius; // +Z in front of globe, -Z behind globe!
          const rotY = oyFlat * Math.cos(tiltRad) - oz * 0.16;

          const worldX = cx + ox;
          const worldY = cy + rotY - Math.sin(s * Math.PI) * radius * 0.12;
          const landBlend = s > 0.74 ? easeInOutCubic((s - 0.74) / 0.26) : 0;
          const x = lerp(worldX, endX, landBlend);
          const y = lerp(worldY, endY, landBlend);
          const z = lerp(oz, radius * 1.05, landBlend);
          const depthNorm = Math.max(-1, Math.min(1, z / (radius * 1.24)));
          const scale = lerp(0.88 + depthNorm * 0.34, 0.56, landBlend);
          return { x, y, z, scale, s };
        };

        const drawOrbitTrail = (rawT: number, frontPass: boolean) => {
          const u = easeInOutCubic(rawT);
          const tailStart = Math.max(0, u - 0.38);
          const steps = 68;
          for (let i = 0; i <= steps; i++) {
            const s = lerp(tailStart, u, i / steps);
            const pt = orbitPointAt(s);
            const isFront = pt.z >= 0;
            if (isFront !== frontPass) continue;
            const ratio = i / steps;
            const alpha = Math.pow(ratio, 1.75) * (frontPass ? 0.92 : 0.42);
            const rDot = (frontPass ? 1.0 : 0.75) + ratio * (frontPass ? 2.4 : 1.4);
            const glowR = rDot * 2.4;
            const dg = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, glowR);
            dg.addColorStop(0, `rgba(255, 226, 150, ${alpha})`);
            dg.addColorStop(0.5, `rgba(217, 164, 65, ${alpha * 0.45})`);
            dg.addColorStop(1, "rgba(217, 164, 65, 0)");
            ctx.fillStyle = dg;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, glowR, 0, Math.PI * 2);
            ctx.fill();
          }

          // Faint dashed orbital ring preview on back/front so user senses the epic circular journey
          ctx.save();
          ctx.setLineDash([2, 7]);
          ctx.beginPath();
          let started = false;
          const ringSteps = 72;
          for (let i = 0; i <= ringSteps; i++) {
            const s = lerp(u, 1, i / ringSteps);
            const pt = orbitPointAt(s);
            if ((pt.z >= 0) !== frontPass) {
              started = false;
              continue;
            }
            if (!started) {
              ctx.moveTo(pt.x, pt.y);
              started = true;
            } else {
              ctx.lineTo(pt.x, pt.y);
            }
          }
          ctx.strokeStyle = frontPass ? "rgba(217, 164, 65, 0.24)" : "rgba(217, 164, 65, 0.1)";
          ctx.lineWidth = frontPass ? 0.9 : 0.65;
          ctx.stroke();
          ctx.restore();

          // Render the folded ancient parchment dart in whichever hemisphere it currently occupies!
          const curr = orbitPointAt(u);
          if ((curr.z >= 0) === frontPass) {
            const ahead = orbitPointAt(Math.min(1, u + 0.012));
            const angle = Math.atan2(ahead.y - curr.y, ahead.x - curr.x);
            drawFoldedScrollDart(curr.x, curr.y, angle, curr.scale, frontPass ? 1 : 0.58);
          }
        };

        // PASS A: Draw the portion of the 3D orbital flight & dart BEHIND the Earth
        const flyRawT = currentPhase === "flying" ? Math.min(1, (now - flightStartRef.current) / FLY_MS) : 0;
        if (currentPhase === "flying") {
          drawOrbitTrail(flyRawT, false);
        }

        // 1. Subtle outer antique-gold atmospheric halo behind globe
        const outerHalo = ctx.createRadialGradient(cx, cy - radius * 0.14, radius * 0.76, cx, cy, radius * 1.38);
        outerHalo.addColorStop(0, "rgba(217, 164, 65, 0.2)");
        outerHalo.addColorStop(0.38, "rgba(217, 164, 65, 0.06)");
        outerHalo.addColorStop(1, "rgba(7, 6, 5, 0)");
        ctx.fillStyle = outerHalo;
        ctx.beginPath();
        ctx.arc(cx, cy, radius * 1.38, 0, Math.PI * 2);
        ctx.fill();

        // 2. Obsidian celestial ocean sphere with warm directional chiaroscuro lighting
        const oceanGrad = ctx.createRadialGradient(
          cx - radius * 0.34,
          cy - radius * 0.38,
          radius * 0.08,
          cx,
          cy,
          radius
        );
        oceanGrad.addColorStop(0, "#241D13");
        oceanGrad.addColorStop(0.45, "#0F0C09");
        oceanGrad.addColorStop(0.84, "#080706");
        oceanGrad.addColorStop(1, "#040302");
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fillStyle = oceanGrad;
        ctx.fill();

        // Clip inside sphere for graticule, continents, and sacred city embers
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.clip();

        // 3. Delicate brass latitude/longitude graticule
        ctx.beginPath();
        pathGen(graticuleData);
        ctx.strokeStyle = "rgba(217, 164, 65, 0.11)";
        ctx.lineWidth = 0.55;
        ctx.stroke();

        // 4. Real world continents (India softly gilded in antique burnished bronze-gold)
        for (const f of countriesData.features) {
          const isIndia = String(f.id) === INDIA_ISO_NUMERIC;
          ctx.beginPath();
          pathGen(f);
          if (isIndia) {
            ctx.fillStyle = "rgba(217, 164, 65, 0.3)";
            ctx.fill();
            ctx.strokeStyle = "rgba(242, 196, 100, 0.72)";
            ctx.lineWidth = 0.9;
            ctx.stroke();
          } else {
            ctx.fillStyle = "rgba(38, 30, 20, 0.85)";
            ctx.fill();
            ctx.strokeStyle = "rgba(217, 164, 65, 0.24)";
            ctx.lineWidth = 0.55;
            ctx.stroke();
          }
        }

        // 5. Nocturnal warm oil-lamp city lights across India & Eurasia
        for (const city of SACRED_CITIES) {
          const angularDist =
            Math.acos(
              Math.max(
                -1,
                Math.min(
                  1,
                  Math.sin((city.coords[1] * Math.PI) / 180) *
                    Math.sin((-rotRef.current[1] * Math.PI) / 180) +
                    Math.cos((city.coords[1] * Math.PI) / 180) *
                      Math.cos((-rotRef.current[1] * Math.PI) / 180) *
                      Math.cos(((city.coords[0] + rotRef.current[0]) * Math.PI) / 180)
                )
              )
            );
          if (angularDist < Math.PI / 2 - 0.04) {
            const p = projection(city.coords);
            if (p) {
              const pulse = 0.8 + 0.2 * Math.sin(now * 0.003 + city.coords[0]);
              const rGlow = (2.8 + city.intensity * 4.5) * pulse;
              const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], rGlow);
              g.addColorStop(0, `rgba(255, 224, 146, ${0.85 * city.intensity})`);
              g.addColorStop(0.45, `rgba(217, 164, 65, ${0.35 * city.intensity})`);
              g.addColorStop(1, "rgba(217, 164, 65, 0)");
              ctx.fillStyle = g;
              ctx.beginPath();
              ctx.arc(p[0], p[1], rGlow, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        // 6. Specular glass rim shadow & warm golden solar terminator crescent
        const rimShade = ctx.createRadialGradient(
          cx - radius * 0.2,
          cy - radius * 0.16,
          radius * 0.62,
          cx,
          cy,
          radius
        );
        rimShade.addColorStop(0, "rgba(0,0,0,0)");
        rimShade.addColorStop(0.82, "rgba(4,3,2,0.45)");
        rimShade.addColorStop(1, "rgba(217,164,65,0.28)");
        ctx.fillStyle = rimShade;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();

        // Crisp hairline outer rim ring
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(217, 164, 65, 0.34)";
        ctx.lineWidth = 1;
        ctx.stroke();

        // 7. Project Maheshwar pin coordinates
        const mAngular = Math.acos(
          Math.max(
            -1,
            Math.min(
              1,
              Math.sin((MAHESHWAR[1] * Math.PI) / 180) *
                Math.sin((-rotRef.current[1] * Math.PI) / 180) +
                Math.cos((MAHESHWAR[1] * Math.PI) / 180) *
                  Math.cos((-rotRef.current[1] * Math.PI) / 180) *
                  Math.cos(((MAHESHWAR[0] + rotRef.current[0]) * Math.PI) / 180)
            )
          )
        );
        const maheshwarVisible = mAngular < Math.PI / 2 - 0.02;
        const mPt = projection(MAHESHWAR);

        // Keep React pin overlay synced cleanly (throttled lightly for smooth performance)
        if (mPt && now - lastPinSync > 45) {
          lastPinSync = now;
          setPinPos({
            x: mPt[0] / width,
            y: mPt[1] / height,
            visible: maheshwarVisible,
          });
        }

        // 8. PASS C: Front half of the 3D full-revolution orbit + molten gold trail + folded parchment dart
        if (currentPhase === "flying") {
          drawOrbitTrail(flyRawT, true);
        }

        // 9. Expanding Golden Ripple Beacon on Maheshwar when Delivered
        if (currentPhase === "delivered" && mPt && maheshwarVisible) {
          const elapsed = (now - deliveredAtRef.current) / 1000;
          for (let i = 0; i < 3; i++) {
            const wave = (elapsed * 0.65 + i * 0.33) % 1;
            const r = 4 + wave * 34;
            const a = (1 - wave) * 0.62;
            ctx.beginPath();
            ctx.arc(mPt[0], mPt[1], r, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(242, 196, 100, ${a})`;
            ctx.lineWidth = 1.1;
            ctx.stroke();
          }

          // Center golden jewel beacon point
          const coreGlow = ctx.createRadialGradient(mPt[0], mPt[1], 0, mPt[0], mPt[1], 12);
          coreGlow.addColorStop(0, "rgba(255, 244, 210, 0.95)");
          coreGlow.addColorStop(0.35, "rgba(242, 196, 100, 0.72)");
          coreGlow.addColorStop(1, "rgba(217, 164, 65, 0)");
          ctx.fillStyle = coreGlow;
          ctx.beginPath();
          ctx.arc(mPt[0], mPt[1], 12, 0, Math.PI * 2);
          ctx.fill();

          ctx.beginPath();
          ctx.arc(mPt[0], mPt[1], 3.2, 0, Math.PI * 2);
          ctx.fillStyle = "#FFF5D6";
          ctx.fill();
        }
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, []);

  // Effortless silky globe dragging with real ball-bearing inertia momentum
  const handleGlobeDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (phase === "flying") return;
    const isMouse = e.pointerType === "mouse";
    isDraggingRef.current = true;
    velRef.current = { vx: 0, vy: 0 };
    lastMoveRef.current = { x: e.clientX, y: e.clientY, t: performance.now() };
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      r0: rotRef.current[0],
      r1: rotRef.current[1],
      locked: isMouse, // Desktop mouse locks immediately — zero sluggish deadzone!
      isMouse,
    };
    if (isMouse) {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
  };

  const handleGlobeMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const d = dragStartRef.current;
    if (!isDraggingRef.current) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.locked) {
      if (Math.abs(dx) > 4 && Math.abs(dx) >= Math.abs(dy) * 0.65) {
        d.locked = true;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      } else if (Math.abs(dy) > 10) {
        isDraggingRef.current = false;
        return;
      } else {
        return;
      }
    }

    if (phaseRef.current === "delivered") {
      userSpunInDeliveredRef.current = true;
    }

    const now = performance.now();
    const dt = Math.max(8, now - lastMoveRef.current.t);
    const stepX = (e.clientX - lastMoveRef.current.x) * 0.72;
    const stepY = -(e.clientY - lastMoveRef.current.y) * 0.56;

    // Smooth EMA velocity for luxurious coasting momentum on release
    const norm = 16 / dt;
    velRef.current = {
      vx: velRef.current.vx * 0.35 + Math.max(-9, Math.min(9, stepX * norm)) * 0.65,
      vy: velRef.current.vy * 0.35 + Math.max(-6, Math.min(6, stepY * norm)) * 0.65,
    };

    lastMoveRef.current = { x: e.clientX, y: e.clientY, t: now };
    rotRef.current = [
      d.r0 + dx * 0.72,
      Math.max(-68, Math.min(68, d.r1 - dy * 0.56)),
    ];
  };

  const handleGlobeUp = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    // If finger paused long before lifting, zero out stale throw velocity
    if (performance.now() - lastMoveRef.current.t > 90) {
      velRef.current = { vx: 0, vy: 0 };
    }
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const saveEmailLocally = (cleaned: string) => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      const history: string[] = Array.isArray(parsed) ? parsed : [];
      if (!history.includes(cleaned)) history.push(cleaned);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(-10)));
      window.localStorage.setItem("sahastrabahu_waitlist_email", cleaned);
    } catch {
      // ignore storage errors
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (phase !== "idle") return;

    const cleaned = email.trim();
    const cleanedNote = note.trim();
    if (!cleaned) {
      setError(t.notify.errorEmpty);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setError(t.notify.errorInvalid);
      return;
    }

    setError(null);
    userSpunInDeliveredRef.current = false;
    velRef.current = { vx: 0, vy: 0 };

    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    const mailPromise = fetch("/api/notify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: cleaned, note: cleanedNote, locale }),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        return { ok: res.ok && data?.ok !== false, error: typeof data?.error === "string" ? data.error : "" };
      })
      .catch(() => ({
        ok: false,
        error: isHi
          ? "नेटवर्क त्रुटि। कृपया पुनः प्रयास करें।"
          : "Network error. Please try again.",
      }));

    if (reducedMotionRef.current) {
      setPhase("folding");
      const result = await mailPromise;
      if (!result.ok) {
        setPhase("idle");
        setError(result.error || (isHi ? "संदेश भेजा नहीं जा सका।" : "Could not send message. Please try again."));
        return;
      }
      saveEmailLocally(cleaned);
      setLastSentEmail(cleaned);
      setLastSentMessage(cleanedNote);
      rotRef.current = [...TARGET_ROTATION];
      deliveredAtRef.current = performance.now();
      setPhase("delivered");
      return;
    }

    // Step 1: Immediately fold the ancient parchment scroll while sending mail in parallel
    setPhase("folding");

    const animationDone = new Promise<void>((resolve) => {
      const t1 = window.setTimeout(() => {
        flightFromRotRef.current = [...rotRef.current];
        flightStartRef.current = performance.now();
        setPhase("flying");
      }, FOLD_MS);

      const t2 = window.setTimeout(() => {
        resolve();
      }, FOLD_MS + FLY_MS);

      timersRef.current = [t1, t2];
    });

    const [result] = await Promise.all([mailPromise, animationDone]);

    if (!result.ok) {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
      setPhase("idle");
      setError(
        result.error ||
          (isHi ? "संदेश भेजा नहीं जा सका। कृपया पुनः प्रयास करें।" : "Could not send your message. Please try again.")
      );
      return;
    }

    // Step 3: Land on Maheshwar + awaken Lord Shiva's distant blessing apparition
    saveEmailLocally(cleaned);
    setLastSentEmail(cleaned);
    setLastSentMessage(cleanedNote);
    deliveredAtRef.current = performance.now();
    setPhase("delivered");
  };

  const handleReset = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    userSpunInDeliveredRef.current = false;
    velRef.current = { vx: 0, vy: 0 };
    setPhase("idle");
    setNote("");
    setEmail("");
    setError(null);
    window.setTimeout(() => {
      emailInputRef.current?.focus({ preventScroll: true });
    }, 180);
  }, [emailInputRef]);

  const previewText = note.trim() || email.trim() || t.notify.scrollEmptyNote;

  return (
    <div className="relative mx-auto mt-5 w-full max-w-2xl sm:mt-10">
      {/* Globe + Distant Shiva Blessing Horizon Stage */}
      <div
        ref={stageRef}
        className="relative h-[350px] w-full overflow-hidden sm:h-[445px]"
      >
        {/* Subtle bottom-to-top atmospheric mist uniting globe rim and distant blessing horizon */}
        <AnimatePresence>
          {phase === "delivered" && (
            <motion.div
              key="shiva-mist-veil"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.8, ease: CINEMA_EASE }}
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[270px] bg-[radial-gradient(ellipse_55%_65%_at_50%_42%,rgba(217,164,65,0.16)_0%,rgba(217,164,65,0.04)_52%,transparent_80%)] sm:h-[310px]"
            />
          )}
        </AnimatePresence>

        {/* Interactive Rotating Obsidian & Gold Globe Canvas */}
        <canvas
          ref={canvasRef}
          onPointerDown={handleGlobeDown}
          onPointerMove={handleGlobeMove}
          onPointerUp={handleGlobeUp}
          onPointerCancel={handleGlobeUp}
          style={{ touchAction: "pan-y" }}
          aria-label="Interactive obsidian antique globe centered on Maheshwar, India"
          className="relative z-20 h-full w-full cursor-grab active:cursor-grabbing"
        />

        {/* Distant Ethereal Silhouette of Lord Shiva Offering Blessings (Abhaya Mudra) rising above the globe horizon */}
        <AnimatePresence>
          {phase === "delivered" && (
            <motion.div
              key="shiva-blessing"
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 0.96, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 1.9, ease: CINEMA_EASE }}
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-[25] flex justify-center"
            >
              <div className="relative h-[196px] w-[340px] sm:h-[238px] sm:w-[416px]">
                <img
                  src="/images/shiva-blessing.jpg"
                  alt=""
                  className="h-full w-full object-cover object-center mix-blend-screen [mask-image:radial-gradient(ellipse_58%_68%_at_50%_52%,black_32%,transparent_82%)] [-webkit-mask-image:radial-gradient(ellipse_58%_68%_at_50%_52%,black_32%,transparent_82%)]"
                />

                {/* Soft warm golden radiance bloom locked exactly on Shiva's open right palm (42.1%, 61.5%) */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: [0.42, 0.88, 0.48], scale: [0.88, 1.24, 0.95] }}
                  transition={{ delay: 0.35, duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute left-[42.1%] top-[61.5%] h-14 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,244,206,0.92)_0%,rgba(246,204,112,0.5)_30%,rgba(217,164,65,0.1)_60%,transparent_78%)] mix-blend-screen sm:h-16 sm:w-16"
                />

                {/* Delicate ethereal golden blessing aura rings pulsing from the open palm */}
                {[0, 1].map((i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.3 }}
                    animate={{ opacity: [0, 0.44, 0], scale: [0.3, 1.9] }}
                    transition={{
                      delay: 0.65 + i * 1.6,
                      duration: 3.2,
                      repeat: Infinity,
                      ease: "easeOut",
                    }}
                    className="absolute left-[42.1%] top-[61.5%] h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#F2C464]/50 blur-[0.4px] sm:h-12 sm:w-12"
                  />
                ))}

                {/* Volumetric Golden Blessing Light Stream anchored in the exact same coordinate frame (0px drift on any screen!) */}
                <motion.svg
                  viewBox="0 0 100 185"
                  preserveAspectRatio="none"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ delay: 0.55, duration: 1.5, ease: CINEMA_EASE }}
                  className="pointer-events-none absolute inset-x-0 top-0 h-[185%] w-full overflow-visible mix-blend-screen"
                >
                  <defs>
                    <linearGradient id="ashirwadCone" x1="42.1" y1="61.5" x2="50" y2="148" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#FFF5D4" stopOpacity="0.62" />
                      <stop offset="22%" stopColor="#F2C464" stopOpacity="0.34" />
                      <stop offset="68%" stopColor="#D9A441" stopOpacity="0.14" />
                      <stop offset="100%" stopColor="#D9A441" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="ashirwadRay" x1="42.1" y1="61.5" x2="50" y2="146" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#FFF7DC" stopOpacity="0.68" />
                      <stop offset="40%" stopColor="#F2C464" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#D9A441" stopOpacity="0" />
                    </linearGradient>
                    <filter id="beamSoftBlur" x="-40%" y="-20%" width="180%" height="140%">
                      <feGaussianBlur stdDeviation="2.4" />
                    </filter>
                    <filter id="raySoftBlur" x="-40%" y="-20%" width="180%" height="140%">
                      <feGaussianBlur stdDeviation="1.1" />
                    </filter>
                  </defs>

                  {/* Wide soft golden light cone streaming from Shiva's raised palm onto Maheshwar */}
                  <motion.polygon
                    points="40.6,61.5 43.6,61.5 59,150 41,150"
                    fill="url(#ashirwadCone)"
                    filter="url(#beamSoftBlur)"
                    animate={{ opacity: [0.58, 0.92, 0.58] }}
                    transition={{ duration: 4.0, repeat: Infinity, ease: "easeInOut" }}
                  />

                  {/* Three gentle feathered incense rays radiating softly from the palm fingers */}
                  <motion.polygon
                    points="41.4,61 42.8,61 49,146 43.5,146"
                    fill="url(#ashirwadRay)"
                    filter="url(#raySoftBlur)"
                    animate={{ opacity: [0.35, 0.72, 0.35] }}
                    transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
                  />
                  <motion.polygon
                    points="41.9,61 43.3,61 55.5,146 50.5,146"
                    fill="url(#ashirwadRay)"
                    filter="url(#raySoftBlur)"
                    animate={{ opacity: [0.22, 0.55, 0.22] }}
                    transition={{ delay: 0.7, duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
                  />

                  {/* Soft descending golden blessing motes flowing from Shiva's palm straight onto India */}
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <motion.circle
                      key={i}
                      r={i % 2 === 0 ? 0.65 : 0.45}
                      fill="#FFF4CE"
                      initial={{ cx: 42.1, cy: 61.5, opacity: 0 }}
                      animate={{
                        cx: [42.1 + (i - 2.5) * 0.4, 50 + (i - 2.5) * 1.4],
                        cy: [62, 144],
                        opacity: [0, 0.85, 0.55, 0],
                      }}
                      transition={{
                        delay: 0.75 + i * 0.55,
                        duration: 2.8,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                    />
                  ))}
                </motion.svg>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Ancient Folding Bhojpatra Scroll Card (live-prints as user types, then folds into dart!) */}
        <AnimatePresence>
          {(phase === "idle" || phase === "folding") && (
            <motion.div
              key="parchment-scroll"
              style={{ perspective: 900 }}
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={
                phase === "folding"
                  ? {
                      opacity: [1, 1, 0],
                      scale: [1, 0.58, 0.16],
                      rotateX: [0, 52, 68],
                      rotateZ: [0, 10, 22],
                      y: [0, 48, 128],
                      x: [0, 46, 118],
                    }
                  : { opacity: 1, y: 0, scale: 1, rotateX: 0, rotateZ: 0, x: 0 }
              }
              exit={{ opacity: 0, scale: 0.16 }}
              transition={
                phase === "folding"
                  ? { duration: FOLD_MS / 1000, ease: [0.55, 0.06, 0.68, 0.19] }
                  : { duration: 0.65, ease: CINEMA_EASE }
              }
              className="pointer-events-none absolute left-3 top-3 z-30 w-[210px] origin-center sm:left-6 sm:top-5 sm:w-[248px]"
            >
              <div className="relative overflow-hidden border border-[#D9A441]/40 bg-[linear-gradient(155deg,#241B12_0%,#140F0A_68%,#0D0A07_100%)] p-3.5 text-left shadow-[0_20px_50px_rgba(0,0,0,0.8)] sm:p-4">
                {/* Antique parchment corner filigree */}
                <span className="absolute left-1.5 top-1.5 h-2.5 w-2.5 border-l border-t border-[#D9A441]/60" />
                <span className="absolute bottom-1.5 right-1.5 h-2.5 w-2.5 border-b border-r border-[#D9A441]/60" />
                {/* Subtle parchment fold crease lines appearing during fold */}
                <div
                  className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
                    phase === "folding" ? "opacity-100" : "opacity-25"
                  }`}
                  style={{
                    backgroundImage:
                      "linear-gradient(135deg, transparent 49.4%, rgba(217,164,65,0.45) 50%, transparent 50.6%), linear-gradient(45deg, transparent 49.4%, rgba(217,164,65,0.35) 50%, transparent 50.6%)",
                  }}
                />
                <div className="flex items-center justify-between gap-2 border-b border-[#D9A441]/20 pb-2">
                  <span
                    className={`truncate text-[#D9A441]/90 ${
                      isHi
                        ? "font-devanagari text-[10px]"
                        : "font-ui text-[8px] font-medium uppercase tracking-[0.2em]"
                    }`}
                  >
                    {t.notify.scrollHeader}
                  </span>
                  {/* Tiny antique wax seal */}
                  <span className="font-devanagari flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#F2C464]/55 bg-[#5E2814] text-[10px] text-[#F2C464] shadow-[0_0_12px_rgba(217,164,65,0.35)]">
                    स
                  </span>
                </div>
                <p
                  className={`mt-2.5 line-clamp-3 break-words text-[#EDE6DA]/88 ${
                    isHi
                      ? "font-devanagari text-xs leading-[1.6]"
                      : "font-serif-editorial text-[13px] italic leading-[1.4]"
                  }`}
                >
                  {previewText}
                </p>
                {email.trim() && note.trim() && (
                  <p className="mt-2 truncate font-ui text-[9px] font-light tracking-[0.06em] text-[#B8A68A]/75">
                    — {email.trim()}
                  </p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Delivered Destination Pin Badge cleanly beside Maheshwar (never obscuring Shiva's raised hand above) */}
        <AnimatePresence>
          {phase === "delivered" && pinPos.visible && (
            <motion.div
              key="maheshwar-pin"
              initial={{ opacity: 0, y: 10, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.92 }}
              transition={{ duration: 0.75, ease: CINEMA_EASE }}
              style={{
                left: `${Math.min(72, Math.max(28, pinPos.x * 100))}%`,
                top: `${Math.min(86, Math.max(58, pinPos.y * 100 + 13))}%`,
              }}
              className="pointer-events-none absolute z-30 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
            >
              <div className="h-5 w-px bg-gradient-to-t from-[#F2C464] to-[#D9A441]/25 sm:h-6" />
              <div className="flex items-center gap-2 whitespace-nowrap border border-[#D9A441]/55 bg-[#0C0906]/94 px-3.5 py-1.5 shadow-[0_12px_34px_rgba(0,0,0,0.9)] backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-[#F2C464] shadow-[0_0_8px_#F2C464]" />
                <span
                  className={`text-[#EDE6DA] ${
                    isHi
                      ? "font-devanagari text-xs tracking-[0.03em]"
                      : "font-ui text-[10px] font-medium tracking-[0.12em]"
                  }`}
                >
                  {t.notify.landedPin}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom horizon fade uniting globe smoothly into the composer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-14 bg-gradient-to-t from-[#0A0806] via-[#0A0806]/55 to-transparent"
        />
      </div>

      {/* Ancient Scroll Composer Card (Obsidian + Antique Gold, Aceternity interaction shape) */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="relative z-30 border border-[#D9A441]/35 bg-[#0F0C09]/92 text-left shadow-[0_28px_80px_rgba(0,0,0,0.85)] backdrop-blur-md"
      >
        {/* Top corner hairline brackets */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-2 top-2 h-2.5 w-2.5 border-l border-t border-[#D9A441]/55"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-2 top-2 h-2.5 w-2.5 border-r border-t border-[#D9A441]/55"
        />

        {/* Recipient Row */}
        <div className="flex flex-wrap items-center gap-2.5 border-b border-[#D9A441]/18 px-4 py-3 sm:px-6">
          <span
            className={`text-[#B8A68A]/75 ${
              isHi
                ? "font-devanagari text-xs"
                : "font-ui text-[10px] font-medium uppercase tracking-[0.22em]"
            }`}
          >
            {t.notify.toLabel}
          </span>
          <span className="inline-flex items-center gap-2 border border-[#D9A441]/28 bg-[#D9A441]/[0.08] px-3 py-1">
            <MapPin className="h-3 w-3 text-[#D9A441]" />
            <span
              className={`text-[#EDE6DA]/92 ${
                isHi
                  ? "font-devanagari text-xs tracking-[0.03em]"
                  : "font-ui text-[10px] font-light tracking-[0.12em]"
              }`}
            >
              {t.notify.destinationLabel}
            </span>
          </span>
        </div>

        {/* Input Body OR Blessed Confirmation Copy */}
        <AnimatePresence mode="wait">
          {phase === "delivered" ? (
            <motion.div
              key="delivered-body"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.55, ease: CINEMA_EASE }}
              className="px-5 py-6 sm:px-6 sm:py-7"
            >
              <p
                className={`text-[#EDE6DA] ${
                  isHi
                    ? "font-devanagari text-xl leading-[1.35]"
                    : "font-cinzel text-lg tracking-[0.1em] sm:text-xl"
                }`}
              >
                {t.notify.successTitle}
              </p>
              <p
                className={`mt-1.5 text-[#D9A441] ${
                  isHi
                    ? "font-devanagari text-base leading-[1.7]"
                    : "font-serif-editorial text-lg italic leading-[1.5]"
                }`}
              >
                {t.notify.blessingCaption}
              </p>
              {lastSentMessage && (
                <p
                  className={`mt-3 border-l border-[#D9A441]/40 pl-3.5 text-sm text-[#D8CFC0]/75 ${
                    isHi ? "font-devanagari leading-[1.6]" : "font-serif-editorial italic text-base"
                  }`}
                >
                  “{lastSentMessage}”
                </p>
              )}
              {lastSentEmail && (
                <p className="mt-3 font-ui text-[10px] font-light tracking-[0.08em] text-[#B8A68A]/70">
                  {lastSentEmail}
                </p>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="composer-inputs"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="px-4 py-4 sm:px-6 sm:py-5"
            >
              <label htmlFor="waitlist-email" className="sr-only">
                {t.notify.placeholder}
              </label>
              <input
                ref={emailInputRef}
                id="waitlist-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                disabled={phase !== "idle"}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                placeholder={t.notify.placeholder}
                className={`w-full border-b border-[#D9A441]/25 bg-transparent pb-3 text-[#EDE6DA] placeholder-[#B8A68A]/50 transition-colors duration-300 focus:border-[#D9A441] focus:outline-none disabled:opacity-50 ${
                  isHi ? "font-devanagari text-base" : "font-serif-editorial text-lg sm:text-xl"
                }`}
              />

              <label htmlFor="waitlist-note" className="sr-only">
                {t.notify.notePlaceholder}
              </label>
              <textarea
                id="waitlist-note"
                rows={2}
                maxLength={180}
                disabled={phase !== "idle"}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={t.notify.notePlaceholder}
                className={`mt-3 w-full resize-none bg-transparent text-[#D8CFC0]/90 placeholder-[#B8A68A]/42 focus:outline-none disabled:opacity-50 ${
                  isHi
                    ? "font-devanagari text-sm leading-[1.65]"
                    : "font-serif-editorial text-base italic leading-[1.45] sm:text-lg"
                }`}
              />

              {error && (
                <p
                  role="alert"
                  className={`mt-2 text-sm text-[#F2C464] ${
                    isHi ? "font-devanagari" : "font-ui text-xs tracking-[0.04em]"
                  }`}
                >
                  {error}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D9A441]/18 bg-[#0A0806]/70 px-4 py-3 sm:px-6">
          {phase === "delivered" ? (
            <button
              type="button"
              onClick={handleReset}
              className={`group inline-flex cursor-pointer items-center gap-2 text-[#EDE6DA]/90 transition-colors duration-300 hover:text-[#D9A441] ${
                isHi
                  ? "font-devanagari text-sm"
                  : "font-ui text-[11px] font-medium tracking-[0.14em]"
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5 transition-transform duration-500 group-hover:-rotate-90" />
              <span>{t.notify.writeAnother}</span>
            </button>
          ) : (
            <p
              className={`text-[#B8A68A]/68 ${
                isHi
                  ? "font-devanagari text-xs"
                  : "font-ui text-[10px] font-light tracking-[0.08em]"
              }`}
            >
              {t.notify.note}
            </p>
          )}

          {phase === "delivered" ? (
            <span
              className={`inline-flex items-center gap-2 bg-[#D9A441] px-5 py-2.5 text-[#0B0A09] ${
                isHi
                  ? "font-devanagari text-sm"
                  : "font-ui text-[11px] font-semibold uppercase tracking-[0.2em]"
              }`}
            >
              <span>{t.notify.sentButton}</span>
              <Check className="h-4 w-4 stroke-[2.5]" />
            </span>
          ) : (
            <button
              type="submit"
              disabled={phase !== "idle"}
              className={`inline-flex cursor-pointer items-center gap-2.5 bg-[#D9A441] px-6 py-2.5 text-[#0B0A09] shadow-[0_10px_30px_rgba(217,164,65,0.2)] transition-all duration-300 hover:bg-[#F2C464] active:scale-[0.98] disabled:cursor-wait disabled:opacity-80 ${
                isHi
                  ? "font-devanagari text-sm tracking-[0.05em]"
                  : "font-ui text-[11px] font-semibold uppercase tracking-[0.2em]"
              }`}
            >
              <span>
                {phase === "idle" ? t.notify.sendButton : t.notify.sendingButton}
              </span>
              <Send className={`h-3.5 w-3.5 ${phase !== "idle" ? "animate-pulse" : ""}`} />
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
