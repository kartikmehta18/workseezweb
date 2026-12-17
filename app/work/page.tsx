import type { Metadata } from "next";
import DemoNavbarSectionTwo from "@/components/ui/navbar-section-2-demo";
import WorkHeroSection from "@/components/ui/work-hero-section";
import WorkPostsSection from "@/components/ui/work-posts-section";
import WorkVideosSection from "@/components/ui/work-videos-section";
import WorkCarouselsSection from "@/components/ui/work-carousels-section";
import FaqSection, { type Faq } from "@/components/ui/faq-section";
import SiteFooter from "@/components/ui/site-footer";

export const metadata: Metadata = {
  title: "Our Work — Workseez",
  description: "Posts, reels and LinkedIn carousels Workseez has made for creators and brands.",
};

// Draft answers — check they match how Workseez actually works before launch.
const workFaqs: Faq[] = [
  {
    q: "Are these real client posts?",
    a: "Yes. Every post, reel and carousel on this page was published by a client on their own LinkedIn or Instagram. Tap a card to see the original.",
  },
  {
    q: "What types of content do you make?",
    a: "Animated infographic posts, short-form reels and multi-page carousels, plus the captions, hooks and scripts that go with them.",
  },
  {
    q: "Will the content match my brand?",
    a: "Yes. We work from your colours, fonts and tone of voice, and put your name and photo on every piece so it reads as yours.",
  },
  {
    q: "Can one idea become a post, a reel and a carousel?",
    a: "Yes, and we often do it that way. One topic is reshaped for each format and platform, so you get more reach from the same idea.",
  },
  {
    q: "How many pieces do I get each month?",
    a: "It depends on your plan. See our pricing, or book a call and we'll suggest a mix of posts, reels and carousels that fits your goals.",
  },
];

export default function WorkPage() {
  return (
    <main className="flex flex-1 flex-col bg-white">
      <DemoNavbarSectionTwo />
      <WorkHeroSection />
      <WorkPostsSection />
      <WorkVideosSection />
      <WorkCarouselsSection />
      <FaqSection faqs={workFaqs} intro="Common questions about the content we make and how it gets made." />
      <SiteFooter />
    </main>
  );
}
