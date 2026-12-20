"use client";

import { motion, useReducedMotion } from "motion/react";
import { ArrowDown, Briefcase } from "lucide-react";
import SectionBadge from "@/components/ui/section-badge";

/* Work page intro: "Our Work" heading with jump links to each section below. */

const jumpLinks = [
  { label: "Posts", href: "#posts" },
  { label: "Videos", href: "#videos" },
  { label: "Carousels", href: "#carousels" },
];

export default function WorkHeroSection() {
  const reduceMotion = useReducedMotion();
  const rise = (delay = 0, fade = true) =>
    reduceMotion
      ? {}
      : {
          initial: fade ? { opacity: 0, y: 24 } : { y: 24 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.8, delay, ease: [0.2, 0.8, 0.2, 1] as const },
        };

  return (
    <section className="relative w-full overflow-hidden px-6 pb-6 pt-6 font-sauce text-brand-navy md:pb-8 md:pt-8">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-circuit" />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0)_55%,#fff_100%)]" />

      <div className="relative mx-auto flex max-w-[820px] flex-col items-center text-center">
        <motion.div {...rise()}>
          <SectionBadge icon={Briefcase}>Portfolio</SectionBadge>
        </motion.div>
        {/* The heading only slides (no fade), so it is visible from the first paint instead of waiting for JavaScript. */}
        <motion.h1 {...rise(0.05, false)} className="mt-6 text-[48px] font-semibold leading-[1] tracking-[-0.045em] md:text-[72px]">
          Our <span className="text-brand-red">Work</span>
        </motion.h1>
        <motion.p {...rise(0.1)} className="mt-6 max-w-[560px] text-[18px] leading-[1.45] text-slate-600 md:text-[20px]">
          Posts, reels and carousels we&rsquo;ve made for creators and brands on LinkedIn and Instagram.
        </motion.p>
        <motion.nav {...rise(0.15)} aria-label="Sections" className="mt-8 flex flex-wrap justify-center gap-2.5">
          {jumpLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="group inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[15px] font-medium text-brand-navy shadow-[0_10px_24px_-16px_rgba(6,17,40,.5)] ring-1 ring-slate-200 transition-[translate] duration-300 hover:-translate-y-0.5 hover:ring-slate-300"
            >
              {link.label}
              <ArrowDown className="size-3.5 text-slate-400 transition-transform duration-300 group-hover:translate-y-0.5" />
            </a>
          ))}
        </motion.nav>
      </div>
    </section>
  );
}
