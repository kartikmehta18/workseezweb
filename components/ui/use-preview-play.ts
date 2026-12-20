"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { useInView, useReducedMotion } from "motion/react";

const HOVER_QUERY = "(hover: hover) and (pointer: fine)";
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(HOVER_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/**
 * When a card's video loop should play, so a grid of cards doesn't decode many videos at once while scrolling.
 * Mouse: while the card is hovered (or focused). Touch: while most of the card is on screen.
 * Spread `bind` onto the card and attach `ref` to it.
 */
export function usePreviewPlay<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const reduceMotion = useReducedMotion();
  const inView = useInView(ref, { amount: 0.6 });
  const [active, setActive] = useState(false);
  const canHover = useSyncExternalStore(subscribe, () => window.matchMedia(HOVER_QUERY).matches, () => true);

  const play = !reduceMotion && inView && (canHover ? active : true);
  const bind = {
    onPointerEnter: () => setActive(true),
    onPointerLeave: () => setActive(false),
    onFocus: () => setActive(true),
    onBlur: () => setActive(false),
  };
  return { ref, play, bind };
}
