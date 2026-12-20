"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Play, Trophy } from "lucide-react";
import SectionBadge from "@/components/ui/section-badge";
import { slides } from "@/components/ui/slide-media";

/* "Results our clients love" — two rows of client work: Instagram reels, then LinkedIn post recordings. */

/*
 * Client reels. Each card shows the reel's cover and becomes the live Instagram embed (player, likes,
 * comments) when tapped. Embeds are heavy, so none load with the page. Order = display order.
 */
const instagramReels: { url: string; poster?: string }[] = [
  { url: "https://www.instagram.com/reel/Dbnv5-XNvG2/", poster: slides.reelJobs.poster },
  { url: "https://www.instagram.com/reel/Db8dTtUtAbW/", poster: slides.reelRag.poster },
  { url: "https://www.instagram.com/reel/DgNfSfgp55u/", poster: slides.reelDataEngineer.poster },
  { url: "https://www.instagram.com/reel/DfkvfXQSU80/", poster: slides.reelSql.poster },
  { url: "https://www.instagram.com/reel/Df3IZfQN0IU/", poster: slides.reelPipeline.poster },
  { url: "https://www.instagram.com/reel/Dc_dm1LhH6J/", poster: slides.reelCertifications.poster },
  { url: "https://www.instagram.com/reel/DfCxRMfTdiu/" },
  { url: "https://www.instagram.com/reel/DeuL8TETp2x/", poster: slides.reelMicrosoft.poster },
  { url: "https://www.instagram.com/reel/DcytJPaTdoC/", poster: slides.reelRoleSkills.poster },
  { url: "https://www.instagram.com/reel/DgQCjfOzP6a/", poster: slides.reelRoadmap.poster },
];

/* Clients whose LinkedIn post recordings live in public/client-results as <client>-<n>.mp4. */
const clients = {
  abhisek: "Abhisek Sahu",
  denis: "Denis Panjuta",
  greg: "Greg Coquillo",
  jean: "Jean Lee",
  matthew: "Matthew Coombs",
  shalini: "Shalini Goyal",
  sohan: "Sohan Sethi",
  sumit: "Sumit Gupta",
} as const;

/* LinkedIn post recordings in display order: shuffled once, never the same client twice in a row. */
const linkedinVideos = (
  "sumit-2 jean-4 sohan-5 sumit-1 sohan-8 abhisek-1 jean-1 matthew-4 sumit-5 sohan-3 shalini-2 denis-4 abhisek-2 sohan-7 " +
  "abhisek-8 greg-1 denis-3 matthew-3 denis-1 matthew-6 jean-3 sumit-7 sohan-6 sumit-6 shalini-4 greg-3 abhisek-6 jean-6 " +
  "greg-4 jean-5 sumit-8 denis-5 abhisek-3 matthew-5 shalini-5 abhisek-7 greg-5 jean-7 shalini-1 abhisek-5 matthew-1 denis-6 " +
  "shalini-6 sumit-3 sohan-1 abhisek-4 jean-2 sumit-4 sohan-2 greg-2 sohan-4 shalini-3 matthew-2 denis-2"
).split(" ");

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

/* ----------------------------------- Cards ----------------------------------- */

function Loading() {
  return <div aria-hidden className="absolute inset-0 animate-pulse bg-black/[.04]" />;
}

/** The reel's cover; tapping it swaps in the reel's own Instagram embed, fully interactive. */
function InstagramCard({ url, poster }: { url: string; poster?: string }) {
  const [open, setOpen] = useState(false);
  if (!instagramEmbed(url)) return null;

  return (
    <article className={`${CARD} w-[326px] md:w-[350px]`}>
      {open ? (
        <InstagramEmbed url={url} />
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Play this Instagram reel"
          className="group relative block aspect-[9/16] w-full cursor-pointer overflow-hidden rounded-[15px] bg-brand-navy"
        >
          {poster && <Image src={poster} alt="" fill sizes="350px" draggable={false} className="object-cover" />}
          <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0)_55%,rgba(0,0,0,.6)_100%)]" />
          <span className="absolute left-1/2 top-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/50 text-white transition-[scale,background-color] duration-300 group-hover:scale-110 group-hover:bg-black/65">
            <Play className="ml-1 size-7 fill-white" strokeWidth={0} />
          </span>
          <span className="absolute inset-x-0 bottom-4 text-center text-[14px] font-semibold text-white">Tap to watch on Instagram</span>
        </button>
      )}
    </article>
  );
}

/** Instagram's embed page for the reel. Height follows the size Instagram reports. */
function InstagramEmbed({ url }: { url: string }) {
  const src = instagramEmbed(url)!;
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

  return (
    <div className="relative overflow-hidden rounded-[15px] bg-white" style={{ height: height ?? 640 }}>
      {height === null && <Loading />}
      <iframe
        ref={frame}
        src={src}
        title="Instagram reel"
        scrolling="no"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen; clipboard-write"
        allowFullScreen
        className="relative block size-full border-0"
      />
    </div>
  );
}

/**
 * A silent, looping recording of a client's LinkedIn post. The file loads the first time the card
 * comes into view (cards scrolled out of the row stay unloaded) and plays only while on screen.
 */
function LinkedInVideoCard({ id }: { id: string }) {
  const reduceMotion = useReducedMotion();
  const video = useRef<HTMLVideoElement>(null);
  const seen = useInView(video, { once: true });
  const onScreen = useInView(video, { amount: 0.5 });
  const [loaded, setLoaded] = useState(false);
  const client = clients[id.split("-")[0] as keyof typeof clients];

  useEffect(() => {
    const el = video.current;
    if (!el || !seen) return;
    if (onScreen && !reduceMotion) el.play().catch(() => {});
    else el.pause();
  }, [seen, onScreen, reduceMotion]);

  return (
    <article className={`${CARD} w-[280px] md:w-[300px]`}>
      <div className="relative aspect-[1016/1460] overflow-hidden rounded-[15px] bg-white">
        {!loaded && <Loading />}
        <video
          ref={video}
          src={seen ? `/client-results/${id}.mp4` : undefined}
          aria-label={`${client}'s LinkedIn post`}
          muted
          loop
          playsInline
          preload="auto"
          controls={!!reduceMotion}
          onLoadedData={() => setLoaded(true)}
          className="relative block size-full object-cover"
        />
      </div>
    </article>
  );
}

/* ------------------------------------ Row ------------------------------------ */

/** Horizontal, swipeable row of cards with arrow buttons and edge fades. Also used on the Work page (also on #f4f4f4). */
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

  // Edge fades are gradient overlays in the section background (#f4f4f4) rather than a mask on the
  // track: a mask over scrolling video and iframes forces the browser to re-composite every frame.
  const fade = (side: "start" | "end") => (
    <span
      aria-hidden
      className={`pointer-events-none absolute inset-y-0 w-[72px] from-[#f4f4f4] to-transparent transition-opacity duration-200 ${
        side === "start" ? "left-0 bg-linear-to-r" : "right-0 bg-linear-to-l"
      } ${more[side] ? "opacity-100" : "opacity-0"}`}
    />
  );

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
        style={{ gap: GAP }}
      >
        {children}
      </div>
      {fade("start")}
      {fade("end")}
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
          {instagramReels.map((reel) => (
            <InstagramCard key={reel.url} url={reel.url} poster={reel.poster} />
          ))}
        </ResultRow>
        <ResultRow>
          {linkedinVideos.map((id) => (
            <LinkedInVideoCard key={id} id={id} />
          ))}
        </ResultRow>
      </motion.div>
    </section>
  );
}
