"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, ChevronLeft, ChevronRight, GalleryHorizontalEnd } from "lucide-react";
import SectionBadge from "@/components/ui/section-badge";
import { AuthorAvatar } from "@/components/ui/author-avatar";

/* Work page: LinkedIn carousels, each swipeable page by page right on the card. */

type Carousel = {
  /** Folder under public/work/carousels holding 01.webp, 02.webp, … */
  slug: string;
  pages: number;
  title: string;
  author: string;
  avatar?: string;
  /** The original LinkedIn post, when there is one to link to. */
  href?: string;
};

// Client carousels, rendered from their PDFs (810×1012) to 800px WebP. Ordered so one author's decks don't sit side by side.
const carousels: Carousel[] = [
  { slug: "agentic-ai-weekend-projects", pages: 12, title: "Top 10 agentic AI projects to build this weekend", author: "Anjali Viramgama", avatar: "/clients/anjali-viramgama.jpg" },
  { slug: "ai-feature-worth-building", pages: 10, title: "How I decide if an AI feature is actually worth building", author: "Shania", avatar: "/clients/shania.jpg" },
  { slug: "ai-engineering-projects", pages: 17, title: "15 AI engineering projects that build real-world skills", author: "Anurag Karuparti", avatar: "/clients/anurag-karuparti.jpg" },
  { slug: "ai-certifications", pages: 12, title: "10 AI certifications every job seeker should know in 2026–27", author: "Nikita Chepuri", avatar: "/clients/nikita-chepuri.jpg" },
  { slug: "product-manager-types", pages: 15, title: "12 types of product managers and the core skills for each", author: "Shania", avatar: "/clients/shania.jpg" },
  { slug: "ai-agents-lead-generation", pages: 7, title: "AI agents for lead generation using Claude Code", author: "Denis Panjuta", avatar: "/clients/denis-panjuta.jpg" },
  { slug: "data-youtube-channels", pages: 12, title: "20 YouTube channels every data professional should follow", author: "Abhisek Sahu", avatar: "/clients/abhisek-sahu.jpg" },
  { slug: "stop-learning-coding-skills", pages: 10, title: "Stop learning these coding skills in 2026", author: "Anjali Viramgama", avatar: "/clients/anjali-viramgama.jpg" },
  { slug: "us-resume-mistakes", pages: 14, title: "12 things you should never include on your US résumé", author: "Rudra Roy Choudhury" },
  { slug: "dsa-practice-platforms", pages: 13, title: "20 best platforms to practice DSA", author: "Poornachandra Kongara", avatar: "/clients/chandu-kongara.jpg" },
  { slug: "pm-templates", pages: 12, title: "20 free product management templates every PM needs", author: "Shania", avatar: "/clients/shania.jpg" },
  { slug: "aiml-interview-projects", pages: 10, title: "5 AI/ML projects you can demo in a job interview", author: "Umang Chaudhary", avatar: "/clients/umang.jpg" },
];

const pageSrc = (slug: string, page: number) => `/work/carousels/${slug}/${String(page).padStart(2, "0")}.webp`;

function CarouselCard({ carousel }: { carousel: Carousel }) {
  const reduceMotion = useReducedMotion();
  const track = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  // Furthest page reached; pages already shown stay mounted so swiping back never flashes blank.
  const [seen, setSeen] = useState(0);
  const last = carousel.pages - 1;

  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    const next = Math.round(el.scrollLeft / el.clientWidth);
    if (next !== page) setPage(next);
    if (next > seen) setSeen(next);
  };

  const go = (to: number) => {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: Math.max(0, Math.min(last, to)) * el.clientWidth, behavior: reduceMotion ? "auto" : "smooth" });
  };

  const arrow = (dir: -1 | 1, show: boolean) => (
    <button
      type="button"
      onClick={() => go(page + dir)}
      aria-label={dir < 0 ? "Previous page" : "Next page"}
      tabIndex={show ? 0 : -1}
      className={`absolute top-1/2 z-10 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white/90 text-brand-navy shadow-[0_8px_18px_-8px_rgba(6,17,40,.6)] transition-[opacity,scale] duration-200 hover:scale-105 hover:bg-white ${dir < 0 ? "left-2.5" : "right-2.5"} ${
        show ? "opacity-100 md:opacity-0 md:group-hover/card:opacity-100 md:focus-visible:opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      {dir < 0 ? <ChevronLeft className="size-5" /> : <ChevronRight className="size-5" />}
    </button>
  );

  return (
    <article className="group/card flex w-full max-w-[340px] flex-col rounded-[20px] bg-white p-[5px] shadow-[0_16px_32px_-22px_rgba(6,17,40,.45)] ring-1 ring-slate-200/70">
      <div className="relative overflow-hidden rounded-[15px] bg-slate-100">
        <div
          ref={track}
          onScroll={onScroll}
          role="group"
          aria-roledescription="carousel"
          aria-label={carousel.title}
          className="flex aspect-[4/5] snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {Array.from({ length: carousel.pages }, (_, i) => (
            <div key={i} className="relative h-full w-full flex-none snap-center" aria-roledescription="slide" aria-label={`Page ${i + 1} of ${carousel.pages}`}>
              {/* Only the pages next to the one showing are loaded; the rest load as you swipe toward them. */}
              {i <= seen + 1 && (
                <Image
                  src={pageSrc(carousel.slug, i + 1)}
                  alt={i === 0 ? carousel.title : ""}
                  fill
                  sizes="340px"
                  draggable={false}
                  className="pointer-events-none select-none object-cover"
                />
              )}
            </div>
          ))}
        </div>

        <span className="pointer-events-none absolute right-2.5 top-2.5 rounded-full bg-brand-navy/75 px-2.5 py-1 text-[12px] font-medium tabular-nums text-white">
          {page + 1} / {carousel.pages}
        </span>
        {arrow(-1, page > 0)}
        {arrow(1, page < last)}

        {/* Progress through the deck */}
        <span aria-hidden className="absolute inset-x-3 bottom-3 h-1 overflow-hidden rounded-full bg-black/15">
          <span className="block h-full origin-left rounded-full bg-white transition-transform duration-300" style={{ transform: `scaleX(${(page + 1) / carousel.pages})` }} />
        </span>
      </div>

      <div className="flex items-start gap-3 px-3 pb-3 pt-3.5">
        <span className="relative mt-0.5 size-[34px] flex-none overflow-hidden rounded-full text-[14px] ring-1 ring-slate-200">
          <AuthorAvatar author={carousel.author} avatar={carousel.avatar} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 text-[14px] font-semibold">
            <span className="truncate">{carousel.author}</span>
            <span className="flex-none rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">{carousel.pages} pages</span>
          </p>
          <p className="mt-1 text-[15px] leading-[1.35] text-slate-600">{carousel.title}</p>
        </div>
        {carousel.href && (
          <a
            href={carousel.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`View “${carousel.title}” on LinkedIn`}
            className="grid size-8 flex-none place-items-center rounded-full bg-slate-100 text-brand-navy transition-colors hover:bg-brand-navy hover:text-white"
          >
            <ArrowUpRight className="size-4" />
          </a>
        )}
      </div>
    </article>
  );
}

export default function WorkCarouselsSection() {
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
    <section id="carousels" className="w-full scroll-mt-20 bg-white px-6 py-20 font-sauce text-brand-navy md:py-24">
      <motion.div {...rise()} className="flex flex-col items-center text-center">
        <SectionBadge icon={GalleryHorizontalEnd}>Carousels</SectionBadge>
        <h2 className="mt-5 text-[36px] font-semibold leading-[1.1] tracking-[-0.04em] md:text-[48px]">Carousels worth swiping through</h2>
        <p className="mt-4 max-w-[520px] text-[17px] leading-[1.45] text-slate-600">
          Multi-page LinkedIn carousels that teach one idea well. Swipe or use the arrows to flip through each one.
        </p>
      </motion.div>

      <div className="mx-auto mt-12 flex max-w-[1072px] flex-wrap justify-center gap-6">
        {carousels.map((carousel, i) => (
          <motion.div key={carousel.slug} {...rise(0.05 * (i % 3))} className="flex w-full justify-center sm:w-[340px]">
            <CarouselCard carousel={carousel} />
          </motion.div>
        ))}
      </div>
    </section>
  );
}
