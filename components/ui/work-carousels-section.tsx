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
  href: string;
};

const post = (activityId: string) => `https://www.linkedin.com/feed/update/urn:li:activity:${activityId}/`;

// The client carousels from the home page "Client Results" section. Pages were saved from each
// LinkedIn post's document viewer (1035×1293) and stored as 800px WebP.
const carousels: Carousel[] = [
  { slug: "production-ai-layers", pages: 12, title: "10 layers behind every production AI system", author: "Anjali Viramgama", avatar: "/clients/anjali-viramgama.jpg", href: post("7513213579118977024") },
  { slug: "tokenomics", pages: 11, title: "Tokenomics: the hidden currency of AI", author: "Anjali Viramgama", avatar: "/clients/anjali-viramgama.jpg", href: post("7515746526992732160") },
  { slug: "llm-training-pipeline", pages: 10, title: "The complete LLM training pipeline", author: "Anup Karumanchi", avatar: "/clients/anup-karumanchi.jpg", href: post("7489950689989668864") },
  { slug: "ai-pilot-to-production", pages: 15, title: "From AI pilot to production", author: "Gautami Nadkarni", avatar: "/clients/gautami-nadkarni.jpg", href: post("7470465646003404800") },
  { slug: "end-to-end-ml-projects", pages: 9, title: "10 end-to-end ML projects", author: "Umang Chaudhary", avatar: "/clients/umang.jpg", href: post("7533146064497950720") },
  { slug: "software-engineering-channels", pages: 13, title: "15 YouTube channels to learn software engineering", author: "Anjali Viramgama", avatar: "/clients/anjali-viramgama.jpg", href: post("7498349624781529089") },
  { slug: "college-dsa-balance", pages: 14, title: "How to balance college, DSA, projects and internships", author: "Anjali Viramgama", avatar: "/clients/anjali-viramgama.jpg", href: post("7491848762374488065") },
  { slug: "ai-and-creativity", pages: 13, title: "AI and creativity: friends or foes?", author: "Rushika Rai", href: post("7444084351480336384") },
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
        <a
          href={carousel.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`View “${carousel.title}” on LinkedIn`}
          className="grid size-8 flex-none place-items-center rounded-full bg-slate-100 text-brand-navy transition-colors hover:bg-brand-navy hover:text-white"
        >
          <ArrowUpRight className="size-4" />
        </a>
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
