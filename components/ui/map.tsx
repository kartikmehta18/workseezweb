"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { MapPin } from "lucide-react";
import grid from "@/components/ui/world-map-grid.json";

/*
 * Dotted world map with animated arcs (21st.dev "map"), light theme only, plus one photo pin per client.
 *
 * The dots are pre-rendered by scripts/generate-world-map.mjs into public/world-map.svg, so the
 * 350 KB dotted-map library never reaches the browser. world-map-grid.json holds that map's
 * projection, and projectPoint() below repeats dotted-map's own getPin(): every arc end and city
 * dot lands exactly on a dot of the map.
 */

type LatLng = { lat: number; lng: number; label?: string };

export type MapClient = {
  name: string;
  /** Where the pin points. Clients sharing a city share one glowing dot, each with their own pin. */
  lat: number;
  lng: number;
  /** Shown under the name on hover, e.g. "Seattle, United States". */
  place: string;
  /** Photo in /public, e.g. "/clients/denis-panjuta.jpg". The initial is shown without one. */
  avatar?: string;
  linkedin?: string;
  instagram?: string;
};

interface MapProps {
  dots?: Array<{ start: LatLng; end: LatLng }>;
  clients?: MapClient[];
  lineColor?: string;
  showLabels?: boolean;
  labelClassName?: string;
  animationDuration?: number;
  loop?: boolean;
}

/* ---------- projection (mirrors dotted-map's Mercator getPin) ---------- */

const VB_W = 800;
const VB_H = (VB_W * grid.height) / grid.width;
const WGS84_A = 6378137;
const WGS84_E = 0.0818191908426215;

function projectPoint(lat: number, lng: number) {
  const phi = (lat * Math.PI) / 180;
  const es = WGS84_E * Math.sin(phi);
  const px = (WGS84_A * lng * Math.PI) / 180;
  const py = WGS84_A * Math.log(Math.tan(Math.PI / 4 + phi / 2) * Math.pow((1 - es) / (1 + es), WGS84_E / 2));

  const rawX = (grid.width * (px - grid.X_MIN)) / grid.X_RANGE;
  const row = Math.round((grid.height * (grid.Y_MAX - py)) / grid.Y_RANGE / grid.ystep);
  const shifted = grid.grid === "diagonal" && row % 2 === 0;
  const x = shifted ? Math.round(rawX - 0.5) + 0.5 : Math.round(rawX);

  const scale = VB_W / grid.width;
  return { x: x * scale, y: row * grid.ystep * scale };
}

const createCurvedPath = (start: { x: number; y: number }, end: { x: number; y: number }) => {
  const midX = (start.x + end.x) / 2;
  const midY = Math.min(start.y, end.y) - 50;
  return `M ${start.x} ${start.y} Q ${midX} ${midY} ${end.x} ${end.y}`;
};

const pct = (v: number, of: number) => `${(v / of) * 100}%`;

/* ---------- pin layout ---------- */

// Pins are sized in container-width units, so their size in map units is the same at every width
// and the layout below holds on any screen.
const PIN_CQW = 2.3;
const PIN_D = (PIN_CQW / 100) * VB_W; // pin head width in map units
const TIP = PIN_D * 0.707; // centre of the pin head → its point (a 45°-turned teardrop)
const STEM = TIP + 1.5; // a lone pin stands with its point right on its city dot
const GAP = 4;

type Pt = { x: number; y: number };

/**
 * One pin per client, kept clear of each other: pins start just above their city dot (fanned out
 * when a city has several clients), then overlapping pins push apart while a spring holds each
 * near its city. Deterministic, so server and browser agree.
 */
function layoutPins(anchors: Pt[]): Pt[] {
  const byCity = new Map<string, number[]>();
  anchors.forEach((a, i) => byCity.set(`${a.x},${a.y}`, [...(byCity.get(`${a.x},${a.y}`) ?? []), i]));

  const home: Pt[] = anchors.map((a) => ({ x: a.x, y: a.y - STEM }));
  for (const members of byCity.values()) {
    const n = members.length;
    if (n === 1) continue;
    const spread = Math.min(150, 40 * (n - 1)); // degrees of the fan
    const radius = STEM + (n > 2 ? PIN_D * 0.55 : PIN_D * 0.2);
    members.forEach((i, j) => {
      const angle = ((-spread / 2 + (spread * j) / (n - 1)) * Math.PI) / 180;
      home[i] = { x: anchors[i].x + Math.sin(angle) * radius, y: anchors[i].y - Math.cos(angle) * radius };
    });
  }

  const pos = home.map((p) => ({ ...p }));
  const min = PIN_D + GAP;
  const r = PIN_D / 2;
  for (let step = 0; step < 600; step++) {
    const spring = step < 450 ? 0.04 : 0; // last rounds only separate
    for (let i = 0; i < pos.length; i++) {
      for (let j = i + 1; j < pos.length; j++) {
        let dx = pos[j].x - pos[i].x;
        let dy = pos[j].y - pos[i].y;
        let d = Math.hypot(dx, dy);
        if (d >= min) continue;
        if (d === 0) [dx, dy, d] = [1, 0, 1];
        const push = (min - d) / 2;
        pos[i].x -= (dx / d) * push;
        pos[i].y -= (dy / d) * push;
        pos[j].x += (dx / d) * push;
        pos[j].y += (dy / d) * push;
      }
    }
    pos.forEach((p, i) => {
      p.x += (home[i].x - p.x) * spring;
      p.y += (home[i].y - p.y) * spring;
      p.x = Math.min(VB_W - r, Math.max(r, p.x));
      p.y = Math.min(VB_H - r, Math.max(r, p.y));
    });
  }
  return pos;
}

/* ---------- small pieces ---------- */

function ClientAvatar({ client, sizes }: { client: MapClient; sizes: string }) {
  if (client.avatar) {
    // Resized by the image optimizer (192px sources, shown at 25–44px). Rename a file when replacing a photo so caches pick it up.
    return <Image src={client.avatar} alt="" fill sizes={sizes} draggable={false} className="object-cover" />;
  }
  return (
    <span aria-hidden className="grid size-full place-items-center bg-linear-to-br from-brand-navy-light to-brand-navy font-semibold uppercase text-white">
      {client.name.charAt(0)}
    </span>
  );
}

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.23 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden className={className}>
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.6" cy="6.4" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function SocialLink({ href, label, children, className }: { href: string; label: string; children: React.ReactNode; className: string }) {
  return (
    <a
      href={href.startsWith("http") ? href : `https://${href}`}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-full text-[13px] font-medium text-white transition-[translate,filter] duration-200 hover:-translate-y-0.5 hover:brightness-110 ${className}`}
    >
      {children}
      {label}
    </a>
  );
}

/**
 * A location-pin marker in the brand red with the client's photo in its head, its point on the
 * city. Hover, focus or tap opens a card with their name, city and socials.
 */
function ClientPin({
  client,
  at,
  index,
  open,
  onOpen,
  onClose,
}: {
  client: MapClient;
  at: Pt;
  index: number;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const pointerType = useRef("");
  const xPct = (at.x / VB_W) * 100;
  const yPct = (at.y / VB_H) * 100;
  const below = yPct < 40; // near the top edge: open the card under the pin
  const align = xPct < 18 ? "left-0" : xPct > 82 ? "right-0" : "left-1/2 -translate-x-1/2";

  return (
    <div
      data-map-pin
      className={`absolute -translate-x-1/2 -translate-y-1/2 ${open ? "z-30" : "z-10 hover:z-20"}`}
      style={{ left: pct(at.x, VB_W), top: pct(at.y, VB_H) }}
      onPointerEnter={(e) => e.pointerType === "mouse" && onOpen()}
      onPointerLeave={(e) => e.pointerType === "mouse" && onClose()}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && onClose()}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-label={`${client.name}, ${client.place}`}
        // Mouse: hover already opened it, so a click keeps it open. Touch and keyboard: toggle.
        onPointerDown={(e) => (pointerType.current = e.pointerType)}
        onClick={() => {
          const viaMouse = pointerType.current === "mouse";
          pointerType.current = "";
          if (viaMouse || !open) onOpen();
          else onClose();
        }}
        className="group/pin relative block cursor-pointer rounded-full outline-none"
        style={{ width: `${PIN_CQW}cqw`, height: `${PIN_CQW}cqw` }}
      >
        <motion.span
          className={`absolute inset-0 block origin-[50%_120%] transition-[scale,translate] duration-300 ease-out group-hover/pin:-translate-y-[2px] group-hover/pin:scale-[1.18] ${
            open ? "-translate-y-[2px] scale-[1.18]" : ""
          }`}
          initial={reduceMotion ? false : { opacity: 0, y: -10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 380, damping: 18, delay: 0.25 + index * 0.035 }}
        >
          {/* teardrop body: a square with three round corners, turned so the sharp one points down */}
          <span
            aria-hidden
            className={`absolute inset-0 -rotate-45 rounded-[50%_50%_50%_0] bg-linear-to-br from-[#c8303c] to-[#7d1820] shadow-[-4px_6px_10px_-4px_rgba(6,17,40,.55)] ring-1 ring-black/5 transition-shadow duration-300 group-hover/pin:shadow-[-6px_10px_16px_-5px_rgba(170,36,47,.65)] group-focus-visible/pin:ring-2 group-focus-visible/pin:ring-brand-blue ${
              open ? "shadow-[-6px_10px_16px_-5px_rgba(170,36,47,.65)]" : ""
            }`}
          />
          {/* photo, inside a white rim */}
          <span className="absolute inset-[11%] overflow-hidden rounded-full bg-white p-[7%]">
            <span className="relative block size-full overflow-hidden rounded-full text-[0.95cqw]">
              <ClientAvatar client={client} sizes="40px" />
            </span>
          </span>
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: below ? -6 : 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: below ? -6 : 6, scale: 0.97 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className={`absolute w-60 ${align} ${below ? "top-full pt-[calc(0.6*var(--pin)+10px)]" : "bottom-full pb-2.5"}`}
            style={{ "--pin": `${PIN_CQW}cqw` } as React.CSSProperties}
          >
            <div className="rounded-2xl bg-white p-3 text-left font-sauce text-brand-navy shadow-[0_24px_50px_-20px_rgba(6,17,40,.45)] ring-1 ring-slate-200">
              <div className="flex items-center gap-3">
                <span className="relative size-11 flex-none overflow-hidden rounded-full text-[16px] ring-2 ring-slate-100">
                  <ClientAvatar client={client} sizes="44px" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-semibold leading-tight">{client.name}</p>
                  <p className="mt-1 flex items-center gap-1 truncate text-[12px] text-slate-500">
                    <MapPin className="size-3 flex-none text-brand-red" />
                    {client.place}
                  </p>
                </div>
              </div>
              {(client.linkedin || client.instagram) && (
                <div className="mt-3 flex gap-2">
                  {client.linkedin && (
                    <SocialLink href={client.linkedin} label="LinkedIn" className="bg-[#0a66c2]">
                      <LinkedinIcon className="size-3.5" />
                    </SocialLink>
                  )}
                  {client.instagram && (
                    <SocialLink
                      href={client.instagram}
                      label="Instagram"
                      className="bg-[radial-gradient(circle_at_30%_110%,#fdf497_0%,#fd5949_45%,#d6249f_60%,#285aeb_90%)]"
                    >
                      <InstagramIcon className="size-3.5" />
                    </SocialLink>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------- map ---------- */

export function WorldMap({
  dots = [],
  clients = [],
  lineColor = "#aa242f", // brand red
  showLabels = true,
  labelClassName = "text-sm",
  animationDuration = 2,
  loop = true,
}: MapProps) {
  const [hoveredLocation, setHoveredLocation] = useState<string | null>(null);
  const [openPin, setOpenPin] = useState<number | null>(null);
  const reduceMotion = useReducedMotion();
  // Arc and pulse loops run only while the map is on screen.
  const mapRef = useRef<HTMLDivElement>(null);
  const inView = useInView(mapRef);
  const animate = loop && !reduceMotion && inView;

  // Tap outside or Escape closes the open card (touch has no hover-out).
  useEffect(() => {
    if (openPin === null) return;
    const onDown = (e: PointerEvent) => {
      if (!(e.target as Element).closest?.("[data-map-pin]")) setOpenPin(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenPin(null);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [openPin]);

  const arcs = useMemo(
    () =>
      dots.map((dot) => {
        const start = projectPoint(dot.start.lat, dot.start.lng);
        const end = projectPoint(dot.end.lat, dot.end.lng);
        return { start, end, d: createCurvedPath(start, end) };
      }),
    [dots],
  );

  const pins = useMemo(() => {
    const anchors = clients.map((c) => projectPoint(c.lat, c.lng));
    const placed = layoutPins(anchors);
    return clients.map((client, i) => ({ client, anchor: anchors[i], at: placed[i] }));
  }, [clients]);

  // One glowing, pulsing dot per place: arc ends and client cities, without duplicates.
  const points = useMemo(() => {
    const byKey = new Map<string, { x: number; y: number; label?: string; delay: number }>();
    const add = (p: LatLng, delay: number) => {
      const { x, y } = projectPoint(p.lat, p.lng);
      const key = `${x},${y}`;
      const existing = byKey.get(key);
      if (!existing) byKey.set(key, { x, y, label: p.label, delay });
      else if (!existing.label && p.label) existing.label = p.label;
    };
    dots.forEach((dot) => {
      add(dot.start, 0);
      add(dot.end, 0.5);
    });
    clients.forEach((c) => add({ lat: c.lat, lng: c.lng }, 0.5));
    return [...byKey.values()];
  }, [dots, clients]);

  // Animation timing, as in the original component.
  const staggerDelay = 0.3;
  const totalAnimationTime = dots.length * staggerDelay + animationDuration;
  const pauseTime = 2; // Pause for 2 seconds when all paths are drawn
  const fullCycleDuration = totalAnimationTime + pauseTime;

  return (
    <div ref={mapRef} className="@container relative w-full select-none bg-white font-sans" style={{ aspectRatio: `${grid.width} / ${grid.height}` }}>
      {/* Near the bottom of the page, so it loads lazily rather than competing with the hero. */}
      <Image
        src="/world-map.svg"
        className="pointer-events-none size-full select-none object-contain [mask-image:linear-gradient(to_bottom,transparent,white_10%,white_90%,transparent)]"
        alt="World map"
        width={1056}
        height={Math.round((1056 * grid.height) / grid.width)}
        draggable={false}
      />

      <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="path-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="white" stopOpacity="0" />
            <stop offset="5%" stopColor={lineColor} stopOpacity="1" />
            <stop offset="95%" stopColor={lineColor} stopOpacity="1" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <filter id="glow">
            <feMorphology operator="dilate" radius="0.5" />
            <feGaussianBlur stdDeviation="1" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {arcs.map(({ d }, i) => {
          const startTime = (i * staggerDelay) / fullCycleDuration;
          const endTime = (i * staggerDelay + animationDuration) / fullCycleDuration;
          const resetTime = totalAnimationTime / fullCycleDuration;
          return (
            <g key={`path-group-${i}`}>
              <motion.path
                d={d}
                fill="none"
                stroke="url(#path-gradient)"
                strokeWidth="1"
                initial={{ pathLength: reduceMotion ? 1 : 0 }}
                animate={animate ? { pathLength: [0, 0, 1, 1, 0] } : { pathLength: 1 }}
                transition={
                  animate
                    ? { duration: fullCycleDuration, times: [0, startTime, endTime, resetTime, 1], ease: "easeInOut", repeat: Infinity, repeatDelay: 0 }
                    : { duration: reduceMotion ? 0 : animationDuration, delay: reduceMotion ? 0 : i * staggerDelay, ease: "easeInOut" }
                }
              />
              {animate && (
                <motion.circle
                  r="4"
                  fill={lineColor}
                  initial={{ offsetDistance: "0%", opacity: 0 }}
                  animate={{ offsetDistance: [null, "0%", "100%", "100%", "100%"], opacity: [0, 0, 1, 0, 0] }}
                  transition={{ duration: fullCycleDuration, times: [0, startTime, endTime, resetTime, 1], ease: "easeInOut", repeat: Infinity, repeatDelay: 0 }}
                  style={{ offsetPath: `path('${d}')` }}
                />
              )}
            </g>
          );
        })}

        {/* stem from each city dot to its client's pin */}
        {pins.map(({ client, anchor, at }) => (
          <line key={`stem-${client.name}`} x1={anchor.x} y1={anchor.y} x2={at.x} y2={at.y + TIP} stroke="#061128" strokeOpacity="0.45" strokeWidth="0.7" strokeLinecap="round" />
        ))}

        {points.map((point, i) => (
          <g key={`point-${i}`}>
            <motion.g
              onHoverStart={() => point.label && setHoveredLocation(point.label)}
              onHoverEnd={() => setHoveredLocation(null)}
              className="cursor-pointer"
              whileHover={{ scale: 1.2 }}
              transition={{ type: "spring", stiffness: 400, damping: 10 }}
            >
              <circle cx={point.x} cy={point.y} r="3" fill={lineColor} filter="url(#glow)" />
              {animate && (
                <circle cx={point.x} cy={point.y} r="3" fill={lineColor} opacity="0.5">
                  <animate attributeName="r" from="3" to="12" dur="2s" begin={`${point.delay}s`} repeatCount="indefinite" />
                  <animate attributeName="opacity" from="0.6" to="0" dur="2s" begin={`${point.delay}s`} repeatCount="indefinite" />
                </circle>
              )}
            </motion.g>

            {showLabels && point.label && (
              <motion.g
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 * i + 0.3, duration: 0.5 }}
                className="pointer-events-none"
              >
                <foreignObject x={point.x - 50} y={point.y - 35} width="100" height="30" className="block">
                  <div className="flex h-full items-center justify-center">
                    <span className={`rounded-md border border-gray-200 bg-white/95 px-2 py-0.5 font-medium text-black shadow-sm ${labelClassName}`}>{point.label}</span>
                  </div>
                </foreignObject>
              </motion.g>
            )}
          </g>
        ))}
      </svg>

      {pins.map(({ client, at }, i) => (
        <ClientPin
          key={client.name}
          client={client}
          at={at}
          index={i}
          open={openPin === i}
          onOpen={() => setOpenPin(i)}
          onClose={() => setOpenPin((cur) => (cur === i ? null : cur))}
        />
      ))}

      {/* Mobile tooltip for labelled points */}
      <AnimatePresence>
        {hoveredLocation && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute bottom-4 left-4 rounded-lg border border-gray-200 bg-white/90 px-3 py-2 text-sm font-medium text-black backdrop-blur-sm sm:hidden"
          >
            {hoveredLocation}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
