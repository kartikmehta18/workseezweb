"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CircleCheck, Tag } from "lucide-react";
import SectionBadge from "@/components/ui/section-badge";

/* "Pricing that actually makes sense" — three plans, a billing toggle and a custom plan row. */


const customFeatures = ["Custom strategy", "Flexible deliverables", "Scalable ad budget", "Dedicated reporting"];

// Annual billing: 20% off, shown as the monthly equivalent.





export default function PricingSection() {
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
    <section id="pricing" className="w-full bg-white px-6 py-24 font-sauce text-brand-navy">
      <motion.div {...rise()} className="flex flex-col items-center text-center">
        <SectionBadge icon={Tag}>Pricing</SectionBadge>
        <h2 className="mt-7 max-w-[600px] text-[38px] font-semibold leading-[1.12] tracking-[-0.04em] md:text-[52px]">
          Pricing That Actually <br className="hidden md:block" />
          Makes <span className="text-brand-red">Sense</span>
        </h2>
        <p className="mt-3.5 max-w-[450px] text-[17px] leading-[1.35] text-slate-600">
          Straightforward packages with no hidden costs, clear pricing, and transparent deliverables from day one.
        </p>
      </motion.div>

      <div className="mx-auto mt-10 max-w-[1071px]">


        <motion.div
          {...rise(0.1)}
          className="mt-6 grid items-center gap-6 rounded-[20px] bg-slate-50 px-5 py-6 ring-1 ring-slate-200/80 md:grid-cols-[1.35fr_1fr_auto] md:gap-8"
        >
          <div>
            <h3 className="text-[24px] font-medium tracking-[-0.03em]">Custom Plan</h3>
            <p className="mt-2.5 max-w-[430px] text-[17px] leading-[1.35] text-slate-600">
              Need something tailored to your goals? Let&rsquo;s create a custom plan built around your brand and audience.
            </p>
          </div>
          <ul className="grid grid-cols-2 gap-x-10 gap-y-3">
            {customFeatures.map((feature) => (
              <li key={feature} className="flex items-center gap-2 whitespace-nowrap text-[15px] text-slate-600">
                <CircleCheck className="size-3.5 flex-none text-brand-red" />
                {feature}
              </li>
            ))}
          </ul>
          <Link
            href="/contact"
            className="inline-flex h-12 w-fit items-center rounded-full bg-brand-navy px-5 text-[17px] font-semibold text-white shadow-[0_14px_26px_-12px_rgba(6,17,40,.75)] transition-[translate,background-color] duration-300 hover:-translate-y-0.5 hover:bg-brand-navy-light"
          >
            Contact Us
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
