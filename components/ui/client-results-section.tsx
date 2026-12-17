"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Trophy } from "lucide-react";
import SectionBadge from "@/components/ui/section-badge";

/* "Results our clients love" — two carousels of live client posts: Instagram reels, then LinkedIn posts. */

/* Client reels, shown as live Instagram embeds (header, player, likes and comments). Order = display order. */
const instagramReels = [
  "https://www.instagram.com/reel/Dbnv5-XNvG2/",
  "https://www.instagram.com/reel/Db8dTtUtAbW/",
  "https://www.instagram.com/reel/DgNfSfgp55u/",
  "https://www.instagram.com/reel/DfkvfXQSU80/",
  "https://www.instagram.com/reel/Df3IZfQN0IU/",
  "https://www.instagram.com/reel/Dc_dm1LhH6J/",
  "https://www.instagram.com/reel/DfCxRMfTdiu/",
  "https://www.instagram.com/reel/DeuL8TETp2x/",
  "https://www.instagram.com/reel/DcytJPaTdoC/",
  "https://www.instagram.com/reel/DgQCjfOzP6a/",
];

/* Client LinkedIn posts, shown as live LinkedIn embeds (author, post, media, reactions). Any post link works. */
const linkedinPosts = [
  "https://www.linkedin.com/feed/update/urn:li:activity:7513213579118977024/",
  "https://www.linkedin.com/feed/update/urn:li:activity:7515746526992732160/",
  "https://www.linkedin.com/feed/update/urn:li:activity:7498349624781529089/",
  "https://www.linkedin.com/feed/update/urn:li:activity:7491848762374488065/",
  "https://www.linkedin.com/feed/update/urn:li:activity:7533146064497950720/",
  "https://www.linkedin.com/feed/update/urn:li:activity:7489950689989668864/",
  "https://www.linkedin.com/feed/update/urn:li:activity:7470465646003404800/",
  "https://www.linkedin.com/feed/update/urn:li:activity:7444084351480336384/",
];

const ARROW_BG = "bg-brand-navy hover:bg-brand-navy-light";
const GAP = 20;
const IG_ORIGIN = "https://www.instagram.com";
const CARD = "relative flex-none rounded-[20px] bg-white p-[5px] shadow-[0_16px_32px_-22px_rgba(6,17,40,.45)]";

/* -------------------------------- Link parsing -------------------------------- */

/** Instagram post / reel link → its embed page. */
function instagramEmbed(url: string) {
  const m = url.match(/instagram\.com\/(?:[\w.]+\/)?(p|reels?|tv)\/([\w-]+)/);
  if (!m) return null;
  return `https://www.instagram.com/${m[1] === "reels" ? "reel" : m[1]}/${m[2]}/embed/`;
}

/** LinkedIn post link (feed/update URN or /posts/…-activity-ID-…) → its embed page. */
function linkedinEmbed(url: string) {
  const m = decodeURIComponent(url).match(/(activity|ugcPost|share)[:-](\d{15,})/);
  if (!m) return null;
  return `https://www.linkedin.com/embed/feed/update/urn:li:${m[1]}:${m[2]}`;
}

/* ----------------------------------- Cards ----------------------------------- */

function Loading() {
  return <div aria-hidden className="absolute inset-0 animate-pulse bg-black/[.04]" />;
}

/** The reel's own Instagram embed, fully interactive. Height follows the size Instagram reports. */
function InstagramCard({ url }: { url: string }) {
  const src = instagramEmbed(url);
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState<number | null>(null);

  useEffect(() => {
    // Instagram's embed page posts {"type":"MEASURE","details":{"height":N}} to its parent as it lays out.
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== IG_ORIGIN || e.source !== frame.current?.contentWindow) return;
      try {
        const data = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
        const h = data?.type === "MEASURE" ? Number(data.details?.height) : NaN;
        if (h > 0) setHeight(Math.ceil(h));
      } catch {
        /* not a message for us */
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  if (!src) return null;

  return (
    <article className={`${CARD} w-[326px] md:w-[350px]`}>
      <div className="relative overflow-hidden rounded-[15px] bg-white" style={{ height: height ?? 640 }}>
        {height === null && <Loading />}
        <iframe
          ref={frame}
          src={src}
          title="Instagram reel"
          loading="lazy"
          scrolling="no"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen; clipboard-write"
          allowFullScreen
          className="relative block size-full border-0"
        />
      </div>
    </article>
  );
}

/** The post's own LinkedIn embed, fully interactive. LinkedIn doesn't report its height, so long posts scroll inside the card. */
function LinkedInCard({ url }: { url: string }) {
  const src = linkedinEmbed(url);
  const [loaded, setLoaded] = useState(false);
  if (!src) return null;

  return (
    <article className={`${CARD} w-[326px] md:w-[420px]`}>
      <div className="relative h-[560px] overflow-hidden rounded-[15px] bg-white md:h-[600px]">
        {!loaded && <Loading />}
        <iframe
          src={src}
          title="LinkedIn post"
          loading="lazy"
          onLoad={() => setLoaded(true)}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen; clipboard-write"
          allowFullScreen
          className="relative block size-full border-0"
        />
      </div>
    </article>
  );
}

/* ------------------------------------ Row ------------------------------------ */

/** Horizontal, swipeable row of cards with arrow buttons and edge fades. Also used on the Work page. */
export function ResultRow({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  const track = useRef<HTMLDivElement>(null);
  // Whether there is more to scroll toward each side; drives the arrows and edge fades.
  const [more, setMore] = useState({ start: false, end: false });

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const start = el.scrollLeft > 4;
    const end = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    setMore((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [update]);

  const step = (dir: -1 | 1) => {
    const el = track.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;
    el.scrollBy({ left: dir * (card.offsetWidth + GAP), behavior: reduceMotion ? "auto" : "smooth" });
  };

  const FADE = 72;
  const mask = `linear-gradient(90deg, ${more.start ? "transparent" : "#000"} 0, #000 ${FADE}px, #000 calc(100% - ${FADE}px), ${more.end ? "transparent" : "#000"} 100%)`;

  const arrow = (dir: -1 | 1, show: boolean) => (
    <button
      type="button"
      onClick={() => step(dir)}
      aria-label={dir < 0 ? "Previous" : "Next"}
      tabIndex={show ? 0 : -1}
      className={`absolute top-1/2 z-10 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-white shadow-[0_8px_18px_-8px_rgba(6,17,40,.7)] transition-[opacity,scale] duration-200 hover:scale-105 ${ARROW_BG} ${dir < 0 ? "left-3" : "right-3"} ${
        show ? "opacity-100 focus-visible:opacity-100 md:opacity-0 md:group-hover/row:opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      {dir < 0 ? <ChevronLeft className="size-5" /> : <ChevronRight className="size-5" />}
    </button>
  );

  return (
    <div className="group/row relative">
      <div
        ref={track}
        onScroll={update}
        className="flex items-start overflow-x-auto py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ gap: GAP, maskImage: mask, WebkitMaskImage: mask }}
      >
        {children}
      </div>
      {arrow(-1, more.start)}
      {arrow(1, more.end)}
    </div>
  );
}

/* ---------------------------------- Section ---------------------------------- */

export default function ClientResultsSection() {
  const reduceMotion = useReducedMotion();

  const rise = (delay = 0) =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 24 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, margin: "-80px" },
          transition: { duration: 0.7, delay, ease: [0.2, 0.8, 0.2, 1] as const },
        };

  return (
    <section id="client-results" className="w-full bg-[#f4f4f4] py-24 font-sauce text-brand-navy">
      <motion.div {...rise()} className="flex flex-col items-center px-6 text-center">
        <SectionBadge icon={Trophy}>Client Results</SectionBadge>
        <h2 className="mt-5 text-[36px] font-semibold leading-[1.1] tracking-[-0.04em] md:text-[48px]">Results our clients love</h2>
      </motion.div>

      <motion.div {...rise(0.1)} className="mx-auto mt-12 flex max-w-[1120px] flex-col gap-5 px-6">
        <ResultRow>
          {instagramReels.map((url) => (
            <InstagramCard key={url} url={url} />
          ))}
        </ResultRow>
        <ResultRow>
          {linkedinPosts.map((url) => (
            <LinkedInCard key={url} url={url} />
          ))}
        </ResultRow>
      </motion.div>
    </section>
  );
}
