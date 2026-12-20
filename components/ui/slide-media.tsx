import { useSyncExternalStore } from "react";
import Image from "next/image";

/** True when the visitor has asked to save data (Chrome/Android "Lite mode", Data Saver). */
const noSubscribe = () => () => {};
const useSaveData = () =>
  useSyncExternalStore(
    noSubscribe,
    () => !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData,
    () => false,
  );

/**
 * Post samples in public/heroslide, converted from the original GIFs (≈31 MB) to
 * short MP4 loops (≈2 MB total) plus WebP stills.
 */
export const slides = {
  aiAgents: { video: "/heroslide/ai-agent-vs-agentic-ai.mp4", poster: "/heroslide/ai-agent-vs-agentic-ai.webp" },
  mcp: { video: "/heroslide/mcp-concepts.mp4", poster: "/heroslide/mcp-concepts.webp" },
  governance: { video: "/heroslide/agentic-ai-governance.mp4", poster: "/heroslide/agentic-ai-governance.webp" },
  repos: { video: "/heroslide/claude-code-agent-repos.mp4", poster: "/heroslide/claude-code-agent-repos.webp" },
  chatbot: { video: "/heroslide/how-ai-chatbot-is-made.mp4", poster: "/heroslide/how-ai-chatbot-is-made.webp" },
  aiSecurity: { video: "/heroslide/ai-security-101.mp4", poster: "/heroslide/ai-security-101.webp" },
  smartFactory: { video: "/heroslide/smart-factory-staircase.mp4", poster: "/heroslide/smart-factory-staircase.webp" },
  pmVsAiPm: { video: "/heroslide/pm-vs-ai-pm.mp4", poster: "/heroslide/pm-vs-ai-pm.webp" },
  enterpriseAi: { video: "/heroslide/enterprise-ai-architecture.mp4", poster: "/heroslide/enterprise-ai-architecture.webp" },
  pmTechStack: { video: "/heroslide/pm-tech-stack.mp4", poster: "/heroslide/pm-tech-stack.webp" },
  dataAnalyst: { video: "/heroslide/data-analyst-career-staircase.mp4", poster: "/heroslide/data-analyst-career-staircase.webp" },
  dataEngineering: { video: "/heroslide/data-engineering-youtube-channels.mp4", poster: "/heroslide/data-engineering-youtube-channels.webp" },
  claudeCodeSetup: { video: "/heroslide/claude-code-30-minutes.mp4", poster: "/heroslide/claude-code-30-minutes.webp" },
  genAiRoadmap: { video: "/heroslide/genai-engineering-roadmap.mp4", poster: "/heroslide/genai-engineering-roadmap.webp" },
  dataAnalyticsYoutube: { video: "/heroslide/data-analytics-youtube-channels.mp4", poster: "/heroslide/data-analytics-youtube-channels.webp" },
  aiMath: { video: "/heroslide/mathematics-for-ai-ml.mp4", poster: "/heroslide/mathematics-for-ai-ml.webp" },
  databricks: { video: "/heroslide/databricks-mastery-guide.mp4", poster: "/heroslide/databricks-mastery-guide.webp" },
  cloudAiStack: { video: "/heroslide/cloud-ai-engineering-stack.mp4", poster: "/heroslide/cloud-ai-engineering-stack.webp" },

  // Instagram reels (9:16), cut to silent 6-second loops.
  reelRag: { video: "/heroslide/reel-rag-explained.mp4", poster: "/heroslide/reel-rag-explained.webp" },
  reelJobs: { video: "/heroslide/reel-find-jobs.mp4", poster: "/heroslide/reel-find-jobs.webp" },
  reelSql: { video: "/heroslide/reel-sql-query-order.mp4", poster: "/heroslide/reel-sql-query-order.webp" },
  reelRoadmap: { video: "/heroslide/reel-ai-roadmap.mp4", poster: "/heroslide/reel-ai-roadmap.webp" },
  reelRoleSkills: { video: "/heroslide/reel-ai-role-skills.mp4", poster: "/heroslide/reel-ai-role-skills.webp" },
  reelCertifications: { video: "/heroslide/reel-ai-certifications.mp4", poster: "/heroslide/reel-ai-certifications.webp" },
  reelMicrosoft: { video: "/heroslide/reel-microsoft-ai-tools.mp4", poster: "/heroslide/reel-microsoft-ai-tools.webp" },
  reelPipeline: { video: "/heroslide/reel-data-analytics-pipeline.mp4", poster: "/heroslide/reel-data-analytics-pipeline.webp" },
  // Instagram doesn't allow this one to play off-site, so it is cover image only.
  reelDataEngineer: { poster: "/heroslide/reel-data-engineer-cost.webp" },
} as const;

export type Slide = { video?: string; poster: string };

/**
 * Always renders the optimized still; when `play` is true, the slide's video (if any) loops muted on top.
 * Only playing cards download video, so background cards and wall tiles cost a small image each.
 */
export function SlideMedia({
  slide,
  alt,
  play = false,
  sizes,
  fit = "object-contain",
  priority = false,
}: {
  slide: Slide;
  alt: string;
  play?: boolean;
  sizes: string;
  /** Tailwind object-fit / object-position classes, applied to both still and video. */
  fit?: string;
  priority?: boolean;
}) {
  // With Data Saver on, the still stays and no video is downloaded.
  const saveData = useSaveData();
  return (
    <>
      <Image
        src={slide.poster}
        alt={alt}
        fill
        sizes={sizes}
        preload={priority}
        draggable={false}
        className={`pointer-events-none select-none ${fit}`}
      />
      {play && slide.video && !saveData && (
        <video
          key={slide.video}
          src={slide.video}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden
          className={`pointer-events-none absolute inset-0 size-full select-none ${fit}`}
        />
      )}
    </>
  );
}
