import type { Metadata } from "next";
import { Geist } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import SmoothScroll from "@/components/smooth-scroll";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const openSauce = localFont({
  src: [
    { path: "./fonts/open-sauce-one-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/open-sauce-one-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/open-sauce-one-600.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-open-sauce",
});


export const metadata: Metadata = {
  title: "Workseez - One Step Solution For Your Business",
  description:
    "Digital Marketing, Web & Software Dev, Video Editing, AI Automation, Content Creation and Social Media.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${openSauce.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <SmoothScroll>{children}</SmoothScroll>
        {/* Fade fixed to the bottom of the screen on every page: frosted on larger screens, a plain
            white fade on phones, where re-blurring the page on every scroll frame is costly. */}
        <div
          aria-hidden
          className="pointer-events-none fixed inset-x-0 bottom-0 z-50 h-18 bg-linear-to-t from-white/70 to-transparent mask-t-from-30% md:bg-none md:backdrop-blur-sm"
        />
      </body>
    </html>
  );
}
