"use client";

import { motion, useReducedMotion } from "motion/react";
import { Play, Video } from "lucide-react";
import SectionBadge from "@/components/ui/section-badge";
import { AuthorAvatar } from "@/components/ui/author-avatar";
import { ResultRow } from "@/components/ui/client-results-section";
import { SlideMedia, slides, type Slide } from "@/components/ui/slide-media";
import { usePreviewPlay } from "@/components/ui/use-preview-play";

/* Work page: row of client reels (9:16). A short silent loop plays on hover (mouse) or on screen (touch); the card opens the full reel. */

type WorkVideo = {
  author: string;
  avatar?: string;
  slide: Slide;
  caption: string;
  href: string;
};

const reel = (id: string) => `https://www.instagram.com/reel/${id}/`;

// Display order. Same reels as the home page "Client Results" section.
const videos: WorkVideo[] = [
  { author: "chandukongara.ai", avatar: "/clients/chandu-kongara.jpg", slide: slides.reelRag, caption: "RAG explained in 60 seconds", href: reel("Db8dTtUtAbW") },
  { author: "aiswaryavenkitesh", avatar: "/clients/aiswarya-venkitesh.jpg", slide: slides.reelRoadmap, caption: "AI mastery roadmap, from zero to hero", href: reel("DgQCjfOzP6a") },
  { author: "karuparti.ai", avatar: "/clients/anurag-karuparti.jpg", slide: slides.reelMicrosoft, caption: "15 Microsoft AI tools and open source projects", href: reel("DeuL8TETp2x") },
  { author: "nikita.chepuri", avatar: "/clients/nikita-chepuri.jpg", slide: slides.reelCertifications, caption: "AI certifications every job seeker must have in 2026", href: reel("Dc_dm1LhH6J") },
  { author: "elevatedecodes", slide: slides.reelSql, caption: "How a SQL query really runs", href: reel("DfkvfXQSU80") },
  { author: "chandukongara.ai", avatar: "/clients/chandu-kongara.jpg", slide: slides.reelJobs, caption: "Find jobs, build your resume, prep for interviews", href: reel("Dbnv5-XNvG2") },
  { author: "karuparti.ai", avatar: "/clients/anurag-karuparti.jpg", slide: slides.reelRoleSkills, caption: "Master the right skills for the role you want", href: reel("DcytJPaTdoC") },
  { author: "elevatedecodes", slide: slides.reelPipeline, caption: "Your first data analytics pipeline using Python", href: reel("Df3IZfQN0IU") },
  { author: "dataelevate_engineer", avatar: "/clients/abhisek-sahu.jpg", slide: slides.reelDataEngineer, caption: "The cost to become a data engineer in 2026-27", href: reel("DgNfSfgp55u") },
];

function VideoCard({ video }: { video: WorkVideo }) {
  const { ref, play, bind } = usePreviewPlay<HTMLAnchorElement>();

  return (
    <a
      ref={ref}
      {...bind}
      href={video.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Watch “${video.caption}” by @${video.author} on Instagram`}
      className="group relative w-[240px] flex-none rounded-[20px] bg-white p-[5px] shadow-[0_16px_32px_-22px_rgba(6,17,40,.45)] md:w-[260px]"
    >
      <div className="relative aspect-[9/16] overflow-hidden rounded-[15px] bg-brand-navy">
        <SlideMedia slide={video.slide} alt={video.caption} play={play} sizes="260px" fit="object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.35)_0%,rgba(0,0,0,0)_18%,rgba(0,0,0,0)_55%,rgba(0,0,0,.85)_100%)]" />

        <span className="absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/45 text-white opacity-0 transition-[opacity,scale] duration-300 group-hover:scale-110 group-hover:opacity-100 group-focus-visible:opacity-100">
          <Play className="ml-0.5 size-6 fill-white" strokeWidth={0} />
        </span>

        <div className="absolute inset-x-0 bottom-0 p-4 text-white">
          <div className="flex items-center gap-2 text-[13px] font-semibold">
            <span className="relative size-[26px] flex-none overflow-hidden rounded-full text-[12px] ring-1 ring-white/70">
              <AuthorAvatar author={video.author} avatar={video.avatar} />
            </span>
            <span className="truncate">@{video.author}</span>
          </div>
          <p className="mt-2 text-[14px] leading-[1.35] text-white/90">{video.caption}</p>
        </div>
      </div>
    </a>
  );
}

export default function WorkVideosSection() {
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
    <section id="videos" className="w-full scroll-mt-20 bg-[#f4f4f4] py-20 font-sauce text-brand-navy md:py-24">
      <motion.div {...rise()} className="flex flex-col items-center px-6 text-center">
        <SectionBadge icon={Video}>Videos</SectionBadge>
        <h2 className="mt-5 text-[36px] font-semibold leading-[1.1] tracking-[-0.04em] md:text-[48px]">Reels people watch to the end</h2>
        <p className="mt-4 max-w-[520px] text-[17px] leading-[1.45] text-slate-600">
          Short-form videos, scripted, edited and captioned for Instagram. Tap any reel to watch it in full.
        </p>
      </motion.div>

      <motion.div {...rise(0.1)} className="mx-auto mt-12 max-w-[1120px] px-6">
        <ResultRow>
          {videos.map((video) => (
            <VideoCard key={video.href} video={video} />
          ))}
        </ResultRow>
      </motion.div>
    </section>
  );
}
