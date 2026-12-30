import { createElement, useEffect, useRef, type DependencyList, type ReactNode, type RefObject } from "react";

type Motion = {
  gsap: typeof import("gsap").gsap;
  ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger;
};

let loading: Promise<Motion> | undefined;

// GSAP loads in the browser only, and never for visitors who turned animations off.
export function loadMotion(): Promise<Motion | null> {
  if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return Promise.resolve(null);
  loading ??= Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([core, plugin]) => {
    core.gsap.registerPlugin(plugin.ScrollTrigger);
    return { gsap: core.gsap, ScrollTrigger: plugin.ScrollTrigger };
  });
  return loading;
}

export function useMotion<T extends Element>(
  ref: RefObject<T | null>,
  setup: (motion: Motion, element: T) => void,
  deps: DependencyList = [],
) {
  useEffect(() => {
    let context: { revert: () => void } | undefined;
    let cancelled = false;
    void loadMotion().then((motion) => {
      const element = ref.current;
      if (!motion || cancelled || !element) return;
      context = motion.gsap.context(() => setup(motion, element), element);
    });
    return () => {
      cancelled = true;
      context?.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

const belowScreen = (element: Element) => element.getBoundingClientRect().top > window.innerHeight * 0.92;

type Tag = "div" | "section" | "header" | "h1" | "h2" | "p" | "li" | "figure" | "ul" | "ol";

type RevealProps = {
  as?: Tag;
  children: ReactNode;
  className?: string;
  id?: string;
  role?: string;
  "aria-labelledby"?: string;
  "aria-label"?: string;
  delay?: number;
  hero?: boolean;
};

// Slides content up as it scrolls into view. `hero` plays once on arrival for content at the top of a page.
export function Reveal({ as = "div", children, delay = 0, hero = false, ...rest }: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  useMotion(ref, ({ gsap }, element) => {
    if (hero) {
      gsap.from(element, { y: 30, duration: 0.9, delay, ease: "power3.out" });
      return;
    }
    if (!belowScreen(element)) return;
    gsap.from(element, {
      y: 46, autoAlpha: 0, duration: 0.8, delay, ease: "power3.out",
      scrollTrigger: { trigger: element, start: "top 90%", once: true },
    });
  });
  return createElement(as, { ref, ...rest }, children);
}

// Reveals the direct children one after another.
export function Stagger({ as = "ul", children, ...rest }: Omit<RevealProps, "delay" | "hero">) {
  const ref = useRef<HTMLElement>(null);
  useMotion(ref, ({ gsap }, element) => {
    if (!belowScreen(element)) return;
    gsap.from(element.children, {
      // Keep cards inside their layout space while revealing: translating the
      // row down can cover the following heading or catalog button.
      scale: 0.98, autoAlpha: 0, duration: 0.7, stagger: 0.07, ease: "power3.out",
      scrollTrigger: { trigger: element, start: "top 88%", once: true },
    });
  });
  return createElement(as, { ref, ...rest }, children);
}
