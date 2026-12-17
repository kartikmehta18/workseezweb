"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, ChevronDown, LayoutGrid } from "lucide-react";
import SectionBadge from "@/components/ui/section-badge";
import { AuthorAvatar } from "@/components/ui/author-avatar";
import { SlideMedia, slides, type Slide } from "@/components/ui/slide-media";
import { usePreviewPlay } from "@/components/ui/use-preview-play";

/* Work page: grid of animated single-image posts (4:5). Animations play on hover (mouse) or while a card is on screen (touch). */

type WorkPost = {
  author: string;
  /** Profile picture; the author's initial is shown without one. */
  avatar?: string;
  platform: "LinkedIn" | "Instagram";
  slide: Slide;
  caption: string;
  /** Link to the published post; the card shows no link without one. */
  href?: string;
};

const linkedin = (shareId: string) => `https://www.linkedin.com/feed/update/urn:li:share:${shareId}`;
const denis = { author: "Denis Panjuta", avatar: "/clients/denis-panjuta.jpg", platform: "LinkedIn" } as const;

// Display order. Same posts as the home page hero; source links come from there.
const posts: WorkPost[] = [
  { ...denis, slide: slides.mcp, caption: "10 MCP concepts every AI builder should know" },
  { author: "Matthew Coombs", avatar: "/clients/matthew-coombs.jpg", platform: "LinkedIn", slide: slides.enterpriseAi, caption: "The enterprise AI architecture, layer by layer", href: linkedin("7495824724292354048") },
  { author: "Greg Coquillo", avatar: "/clients/greg-coquillo.jpg", platform: "LinkedIn", slide: slides.claudeCodeSetup, caption: "Set up Claude Code in 30 minutes", href: linkedin("7511433891975671808") },
  { ...denis, slide: slides.governance, caption: "Deploying AI agents safely: the terms to know" },
  { author: "Nikita Chepuri", avatar: "/clients/nikita-chepuri.jpg", platform: "LinkedIn", slide: slides.pmVsAiPm, caption: "Product Manager vs AI Product Manager", href: linkedin("7529557074154860544") },
  { author: "Sumit Gupta", avatar: "/clients/sumit-gupta.jpg", platform: "LinkedIn", slide: slides.genAiRoadmap, caption: "The GenAI engineering roadmap, simplified", href: linkedin("7524032369234694144") },
  { ...denis, slide: slides.repos, caption: "10 best AI agent repositories for Claude Code" },
  { author: "Nick Tudor", avatar: "/clients/nick-tudor.jpg", platform: "LinkedIn", slide: slides.aiSecurity, caption: "AI Security 101 in a nutshell", href: linkedin("7458122433053679617") },
  { author: "Abhisek Sahu", avatar: "/clients/abhisek-sahu.jpg", platform: "LinkedIn", slide: slides.dataEngineering, caption: "Best YouTube channels for data engineering", href: linkedin("7522184705186680832") },
  { ...denis, slide: slides.aiAgents, caption: "AI agents vs agentic AI, explained" },
  { author: "Oun Muhammad", platform: "LinkedIn", slide: slides.dataAnalyst, caption: "The data analyst career staircase", href: linkedin("7530985920527769601") },
  { author: "Aman Goyal", platform: "LinkedIn", slide: slides.pmTechStack, caption: "The PM tech stack vs the AI PM tech stack", href: linkedin("7529231410633670657") },
  { ...denis, slide: slides.chatbot, caption: "How an AI chatbot is made" },
  { author: "Nick Tudor", avatar: "/clients/nick-tudor.jpg", platform: "LinkedIn", slide: slides.smartFactory, caption: "The smart factory staircase", href: linkedin("7511459703479132160") },
  { author: "Sohan Sethi", avatar: "/clients/sohan-sethi.jpg", platform: "LinkedIn", slide: slides.dataAnalyticsYoutube, caption: "25 YouTube channels to learn data analytics", href: linkedin("7521230222583705600") },
  { author: "Greg Coquillo", avatar: "/clients/greg-coquillo.jpg", platform: "LinkedIn", slide: slides.aiMath, caption: "AI math, explained without the overwhelm", href: linkedin("7518337376398565377") },
  { author: "Sumit Gupta", avatar: "/clients/sumit-gupta.jpg", platform: "LinkedIn", slide: slides.databricks, caption: "The Databricks mastery guide", href: linkedin("7528768502091075585") },
  { author: "Ahmed Ullah Quadri Syed", platform: "LinkedIn", slide: slides.cloudAiStack, caption: "The modern cloud + AI engineering tech stack", href: linkedin("7533121404674785280") },
];

const FIRST_BATCH = 9;

function PostCard({ post }: { post: WorkPost }) {
  const { ref, play, bind } = usePreviewPlay<HTMLElement>();

  return (
    <article
      ref={ref}
      {...bind}
      className="group flex flex-col rounded-[20px] bg-white p-[5px] shadow-[0_16px_32px_-22px_rgba(6,17,40,.45)] ring-1 ring-slate-200/70 transition-[translate] duration-300 hover:-translate-y-1"
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-[15px] bg-slate-100">
        <SlideMedia slide={post.slide} alt={post.caption} play={play} sizes="(min-width: 1024px) 350px, (min-width: 640px) 50vw, 100vw" fit="object-cover" />
      </div>
      <div className="flex items-start gap-3 px-3 pb-3 pt-3.5">
        <span className="relative mt-0.5 size-[34px] flex-none overflow-hidden rounded-full text-[14px] ring-1 ring-slate-200">
          <AuthorAvatar author={post.author} avatar={post.avatar} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 text-[14px] font-semibold">
            <span className="truncate">{post.author}</span>
            <span className="flex-none rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">{post.platform}</span>
          </p>
          <p className="mt-1 text-[15px] leading-[1.35] text-slate-600">{post.caption}</p>
        </div>
        {post.href && (
          <a
            href={post.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`View “${post.caption}” on ${post.platform}`}
            className="grid size-8 flex-none place-items-center rounded-full bg-slate-100 text-brand-navy transition-colors hover:bg-brand-navy hover:text-white"
          >
            <ArrowUpRight className="size-4" />
          </a>
        )}
      </div>
    </article>
  );
}

export default function WorkPostsSection() {
  const reduceMotion = useReducedMotion();
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? posts : posts.slice(0, FIRST_BATCH);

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
    <section id="posts" className="w-full scroll-mt-20 bg-white px-6 pb-20 pt-10 font-sauce text-brand-navy md:pb-24 md:pt-12">
      <motion.div {...rise()} className="flex flex-col items-center text-center">
        <SectionBadge icon={LayoutGrid}>Posts</SectionBadge>
        <h2 className="mt-5 text-[36px] font-semibold leading-[1.1] tracking-[-0.04em] md:text-[48px]">Posts that stop the scroll</h2>
        <p className="mt-4 max-w-[520px] text-[17px] leading-[1.45] text-slate-600">
          Animated infographics that make hard topics easy to follow, and easy to save and share.
        </p>
      </motion.div>

      <div className="mx-auto mt-12 grid max-w-[1072px] gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((post, i) => (
          <motion.div key={post.caption} {...rise(0.05 * (i % 3))}>
            <PostCard post={post} />
          </motion.div>
        ))}
      </div>

      {!showAll && posts.length > FIRST_BATCH && (
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="inline-flex h-[50px] cursor-pointer items-center gap-2 rounded-full bg-white px-6 text-[16px] font-medium tracking-[-0.02em] text-brand-navy shadow-[0_12px_28px_-16px_rgba(6,17,40,.45)] ring-1 ring-slate-200 transition-[translate] duration-300 hover:-translate-y-0.5 hover:ring-slate-300"
          >
            Show all {posts.length} posts
            <ChevronDown className="size-4" />
          </button>
        </div>
      )}
    </section>
  );
}
