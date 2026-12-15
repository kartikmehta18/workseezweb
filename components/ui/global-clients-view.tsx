"use client";

import { motion, useReducedMotion } from "motion/react";
import { Globe } from "lucide-react";
import SectionBadge from "@/components/ui/section-badge";
import { WorldMap, type MapClient } from "@/components/ui/map";

/* Heading, stats and the client map. Data and photos come from global-clients-section.tsx. */

export default function GlobalClientsView({
  clients,
  arcs,
  countryCount,
}: {
  clients: MapClient[];
  arcs: { start: { lat: number; lng: number }; end: { lat: number; lng: number } }[];
  countryCount: number;
}) {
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
    <section id="clients" className="w-full bg-white px-6 py-8 font-sauce text-brand-navy">
      <motion.div {...rise()} className="flex flex-col items-center text-center">
        <SectionBadge icon={Globe}>Global Clients</SectionBadge>
        <h2 className="mt-7 max-w-[640px] text-[38px] font-semibold leading-[1.12] tracking-[-0.04em] md:text-[52px]">
          Our Clients From <br className="hidden md:block" />
          Across The <span className="text-brand-red">World</span>
        </h2>
        <p className="mt-3.5 max-w-[470px] text-[17px] leading-[1.35] text-slate-600">
          Creators, AI engineers, CEOs, CFOs, founders, data analysts and AI leaders who trust us with their content.
        </p>
        <p className="mt-8 flex items-center gap-6 text-[15px] text-slate-600">
          <span>
            <strong className="text-[22px] font-semibold tracking-[-0.03em] text-brand-navy">50+</strong> clients
          </span>
          <span aria-hidden className="h-5 w-px bg-slate-200" />
          <span>
            <strong className="text-[22px] font-semibold tracking-[-0.03em] text-brand-navy">{countryCount}</strong> countries
          </span>
        </p>
      </motion.div>

      <motion.div {...rise(0.1)} className="mx-auto mt-10 max-w-[1200px]">
        {/* Phones: the map keeps a readable size and scrolls sideways. */}
        <div data-lenis-prevent-touch className="-mx-6 overflow-x-auto px-6 pb-2 [scrollbar-width:none] md:mx-0 md:overflow-visible md:px-0">
          <div className="min-w-[720px] md:min-w-0">
            <WorldMap dots={arcs} clients={clients} showLabels={false} />
          </div>
        </div>
        <p className="mt-3 text-center text-[13px] text-slate-400 md:hidden">Swipe to explore the map</p>
      </motion.div>
    </section>
  );
}
