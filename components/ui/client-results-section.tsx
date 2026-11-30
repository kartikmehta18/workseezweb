"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLenis } from "lenis/react";
import { ChevronLeft, ChevronRight, Eye, Play, Trophy, X } from "lucide-react";
import SectionBadge from "@/components/ui/section-badge";
import { slides } from "@/components/ui/slide-media";

/* "Results our clients love" — two carousels of client posts (tall reels, wide videos). */

type ResultItem = {
  handle: string;
  views: string;
  result: string;
  /** YouTube, Instagram or LinkedIn post link. Plays as an embedded frame. */
  url?: string;
  /** Or an image / video file, e.g. "/results/clip.mp4" or "/results/shot.jpg". */
  src?: string;
  /** Thumbnail for the card. YouTube links get one automatically. */
  poster?: string;
  /** "contain" shows the whole picture over a blurred copy, for media that doesn't match the card shape. */
  fit?: "cover" | "contain";
};

/*
 * SAMPLE DATA: replace handles, views and results with real client numbers before launch.
 * Each card takes either a link or a file:
 *   { url: "https://www.youtube.com/watch?v=VIDEO_ID", ... }          thumbnail is automatic
 *   { url: "https://www.youtube.com/shorts/VIDEO_ID", ... }
 *   { url: "https://www.instagram.com/reel/CODE/", poster: "/results/reel.jpg", ... }
 *   { url: "https://www.linkedin.com/posts/name_slug-activity-7234567890123456789-AbCd", ... }
 *   { src: "/results/clip.mp4", poster: "/results/clip.jpg", ... }
 *   { src: "/results/shot.jpg", ... }                                  image only, no play button
 * Instagram and LinkedIn links without a poster show a live preview of the post.
 */
const tallResults: ResultItem[] = [
  { handle: "@street_bite", views: "2.1M", result: "47% increase in online orders", src: slides.mcp.video, poster: slides.mcp.poster },
  { handle: "@wander_leo", views: "620K", result: "41% increase in conversions", src: slides.aiAgents.video, poster: slides.aiAgents.poster },
  { handle: "@urban_blend", views: "3.3M", result: "52% boost in campaign ROI", src: slides.chatbot.video, poster: slides.chatbot.poster },
  { handle: "@focusly", views: "265K", result: "27% increase in watch time", src: slides.repos.video, poster: slides.repos.poster },
  { handle: "@north_studio", views: "1.4M", result: "3x more profile visits", src: slides.governance.video, poster: slides.governance.poster },
];

const wideResults: ResultItem[] = [
  { handle: "@mason_carter", views: "2.4M", result: "+36% viewer retention increased", src: slides.governance.video, poster: slides.governance.poster, fit: "contain" },
  { handle: "@growth_blueprint", views: "1.5M", result: "24K+ organic subscribers gained", src: slides.chatbot.video, poster: slides.chatbot.poster, fit: "contain" },
  { handle: "@harvest_media", views: "890K", result: "+39% qualified leads generated", src: slides.mcp.video, poster: slides.mcp.poster, fit: "contain" },
  { handle: "@daily_dose", views: "1.1M", result: "2x average watch duration", src: slides.aiAgents.video, poster: slides.aiAgents.poster, fit: "contain" },
];

const ARROW_BG = "bg-brand-navy hover:bg-brand-navy-light";
const GAP = 20;
const VIDEO_FILE = /\.(mp4|webm|mov|m4v)(\?|#|$)/i;

/* -------------------------------- Link parsing -------------------------------- */

type Embed = { platform: "youtube" | "instagram" | "linkedin"; src: string; thumb?: string; vertical: boolean };

function parseEmbed(url: string): Embed | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^(www|m)\./, "");

  if (host === "youtu.be" || host === "youtube.com" || host === "youtube-nocookie.com") {
    const id = host === "youtu.be" ? u.pathname.slice(1).split("/")[0] : (u.searchParams.get("v") ?? u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)/)?.[1]);
    if (!id) return null;
    return {
      platform: "youtube",
      src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`,
      thumb: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      vertical: u.pathname.startsWith("/shorts/"),
    };
  }

  if (host === "instagram.com") {
    const m = u.pathname.match(/^\/(?:[\w.]+\/)?(p|reels?|tv)\/([\w-]+)/);
    if (!m) return null;
    const kind = m[1] === "reels" ? "reel" : m[1];
    return { platform: "instagram", src: `https://www.instagram.com/${kind}/${m[2]}/embed/`, vertical: true };
  }

  if (host === "linkedin.com") {
    const m = decodeURIComponent(url).match(/(activity|ugcPost|share)[:-](\d{15,})/);
    if (!m) return null;
    return { platform: "linkedin", src: `https://www.linkedin.com/embed/feed/update/urn:li:${m[1]}:${m[2]}`, vertical: false };
  }

  return null;
}

function describe(item: ResultItem) {
  const embed = item.url ? parseEmbed(item.url) : null;
  const isVideo = !!item.src && VIDEO_FILE.test(item.src);
  const still = item.poster ?? (item.src && !isVideo ? item.src : undefined) ?? embed?.thumb;
  return { embed, isVideo, still, playable: !!embed || isVideo };
}

/* ----------------------------------- Media ----------------------------------- */

function Still({ src, sizes, className }: { src: string; sizes: string; className: string }) {
  // Local files go through next/image; remote thumbnails (YouTube, CDNs) load as-is.
  if (src.startsWith("/")) return <Image src={src} alt="" fill sizes={sizes} draggable={false} className={className} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" loading="lazy" draggable={false} className={`absolute inset-0 size-full ${className}`} />;
}

/** A post's real embed, scaled down to fit the card. Not clickable; the card opens the full player. */
function EmbedPreview({ src }: { src: string }) {
  const BASE = 400;
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / BASE));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden bg-white">
      {scale > 0 && (
        <iframe
          src={src}
          title=""
          aria-hidden
          tabIndex={-1}
          loading="lazy"
          className="pointer-events-none border-0"
          style={{ width: BASE, height: `${100 / scale}%`, transform: `scale(${scale})`, transformOrigin: "0 0" }}
        />
      )}
    </div>
  );
}

function CardMedia({ item, sizes }: { item: ResultItem; sizes: string }) {
  const { embed, isVideo, still } = describe(item);
  const fit = item.fit === "contain" ? "object-contain" : "object-cover";

  if (still) {
    return (
      <>
        {item.fit === "contain" && <Still src={still} sizes="120px" className="scale-125 object-cover opacity-80 blur-2xl" />}
        <Still src={still} sizes={sizes} className={`${fit} transition-transform duration-500 group-hover/card:scale-[1.03]`} />
      </>
    );
  }
  if (isVideo) return <video src={`${item.src}#t=0.1`} muted playsInline preload="metadata" aria-hidden className={`absolute inset-0 size-full ${fit}`} />;
  if (embed) return <EmbedPreview src={embed.src} />;
  return <div className="absolute inset-0 bg-brand-navy" />;
}

/* ----------------------------------- Card ------------------------------------ */

const shapes = {
  tall: { box: "h-[311px] w-[220px] md:h-[368px] md:w-[260px]", sizes: "260px" },
  wide: { box: "h-[272px] w-[322px] md:h-[336px] md:w-[400px]", sizes: "400px" },
};

function ResultCard({ item, shape, onPlay }: { item: ResultItem; shape: keyof typeof shapes; onPlay: (item: ResultItem) => void }) {
  const { playable } = describe(item);
  const hitArea = "absolute inset-x-0 top-0 bottom-[96px] grid place-items-center rounded-t-[15px] outline-none";

  return (
    <article className={`group/card relative flex-none rounded-[20px] bg-white p-[5px] shadow-[0_16px_32px_-22px_rgba(6,17,40,.45)] ${shapes[shape].box}`}>
      <div className="relative size-full overflow-hidden rounded-[15px] bg-black">
        <CardMedia item={item} sizes={shapes[shape].sizes} />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) calc(100% - 175px), rgba(0,0,0,.86) calc(100% - 108px), #000 calc(100% - 64px))" }}
        />

        {playable ? (
          <button type="button" onClick={() => onPlay(item)} aria-label={`Play ${item.handle}`} className={`${hitArea} cursor-pointer`}>
            <span className="grid size-11 place-items-center rounded-full bg-white/25 text-white ring-1 ring-white/30 backdrop-blur-md transition-colors duration-200 group-hover/card:bg-white group-hover/card:text-black group-focus-within/card:bg-white group-focus-within/card:text-black">
              <Play className="ml-0.5 size-[18px]" />
            </span>
          </button>
        ) : (
          item.url && <a href={item.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${item.handle}`} className={hitArea} />
        )}

        <div className="absolute inset-x-0 bottom-0 p-3.5 text-white">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[15px] font-semibold tracking-[-0.01em]">{item.handle}</span>
            <span className="flex flex-none items-center gap-1 text-[12px] font-medium text-white/90">
              <Eye className="size-3.5" />
              <span className="sr-only">Views:</span>
              {item.views}
            </span>
          </div>
          <p className="mt-2.5 flex h-9 items-center justify-center rounded-full border border-white/25 px-3 text-[12.5px] text-white/90">
            <span className="truncate">{item.result}</span>
          </p>
        </div>
      </div>
    </article>
  );
}

/* ------------------------------------ Row ------------------------------------ */

function ResultRow({ items, shape, onPlay }: { items: ResultItem[]; shape: keyof typeof shapes; onPlay: (item: ResultItem) => void }) {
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
        className="flex overflow-x-auto py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ gap: GAP, maskImage: mask, WebkitMaskImage: mask }}
      >
        {items.map((item) => (
          <ResultCard key={`${item.handle}-${item.result}`} item={item} shape={shape} onPlay={onPlay} />
        ))}
      </div>
      {arrow(-1, more.start)}
      {arrow(1, more.end)}
    </div>
  );
}

/* ---------------------------------- Player ----------------------------------- */

const subscribe = () => () => {};

function PlayerMedia({ item }: { item: ResultItem }) {
  const { embed, isVideo } = describe(item);
  const frame = "block border-0";
  const allow = "autoplay; encrypted-media; picture-in-picture; fullscreen; clipboard-write";

  if (embed?.platform === "youtube") {
    const box = embed.vertical ? "h-[min(86vh,780px)] aspect-[9/16]" : "w-[min(92vw,1040px)] aspect-video";
    return <iframe src={embed.src} title={item.handle} allow={allow} allowFullScreen className={`${frame} ${box}`} />;
  }
  if (embed) {
    const box = embed.platform === "instagram" ? "w-[min(92vw,420px)] h-[min(86vh,760px)]" : "w-[min(92vw,520px)] h-[min(86vh,700px)]";
    return <iframe src={embed.src} title={item.handle} allow={allow} allowFullScreen className={`${frame} ${box} bg-white`} />;
  }
  if (isVideo) return <video src={item.src} poster={item.poster} controls autoPlay playsInline className="block max-h-[86vh] max-w-[92vw]" />;
  return null;
}

function Player({ item, onClose }: { item: ResultItem | null; onClose: () => void }) {
  const isClient = useSyncExternalStore(subscribe, () => true, () => false);
  const lenis = useLenis();

  useEffect(() => {
    if (!item) return;
    lenis?.stop();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      lenis?.start();
      window.removeEventListener("keydown", onKey);
    };
  }, [item, lenis, onClose]);

  if (!isClient) return null;

  return createPortal(
    <AnimatePresence>
      {item && (
        <motion.div
          key="player"
          role="dialog"
          aria-modal
          aria-label={`${item.handle} video`}
          data-lenis-prevent
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] grid place-items-center bg-brand-navy/80 p-4 backdrop-blur-sm"
        >
          <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid size-10 cursor-pointer place-items-center rounded-full bg-white/10 text-white ring-1 ring-white/20 transition-colors hover:bg-white/20">
            <X className="size-5" />
          </button>
          <motion.div
            onClick={(e) => e.stopPropagation()}
            initial={{ scale: 0.96, y: 12 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.96, y: 12 }}
            transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
            className="overflow-hidden rounded-2xl bg-black shadow-2xl"
          >
            <PlayerMedia item={item} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/* ---------------------------------- Section ---------------------------------- */

export default function ClientResultsSection() {
  const reduceMotion = useReducedMotion();
  const [playing, setPlaying] = useState<ResultItem | null>(null);
  const close = useCallback(() => setPlaying(null), []);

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
        <ResultRow items={tallResults} shape="tall" onPlay={setPlaying} />
        <ResultRow items={wideResults} shape="wide" onPlay={setPlaying} />
      </motion.div>

      <Player item={playing} onClose={close} />
    </section>
  );
}
