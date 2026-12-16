import { useAnimate } from "framer-motion";
import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";

type StackedCard = { card: HTMLLIElement; x: number; y: number; rotation: number };

function clearStack(card: HTMLLIElement) {
  delete card.dataset["stack"];
  for (const property of ["--stack-x", "--stack-y", "--stack-angle", "--stack-layer"]) {
    card.style.removeProperty(property);
  }
}

export function MotionGrid({ children }: { children: ReactNode }) {
  const [grid, animate] = useAnimate<HTMLUListElement>();
  const activeCard = useRef<HTMLLIElement>(null);
  const tiltFrame = useRef(0);

  useEffect(() => {
    const list = grid.current;
    if (!list || !("IntersectionObserver" in window) || !("ResizeObserver" in window)) {
      return () => cancelAnimationFrame(tiltFrame.current);
    }

    const items = list.querySelectorAll<HTMLLIElement>(":scope > li");
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const opened = new WeakSet<HTMLLIElement>();
    const pending = new Map<HTMLLIElement, StackedCard[]>();
    const running = new Map<HTMLLIElement, ReturnType<typeof animate>>();
    let gridWidth = 0;

    function openRow(row: StackedCard[], withMotion: boolean) {
      row.forEach(({ card, x, y, rotation }, index) => {
        opened.add(card);
        pending.delete(card);
        observer.unobserve(card);
        if (!withMotion) {
          clearStack(card);
          return;
        }

        card.dataset["stack"] = "opening";
        const animation = animate(card, {
          x: [x, 0], y: [y, 0], rotate: [rotation, 0], scale: [0.84, 1],
        }, { type: "spring", stiffness: 155, damping: 17, delay: index * 0.045 });
        running.set(card, animation);
        void animation.then(() => {
          running.delete(card);
          clearStack(card);
        });
      });
    }

    const observer = new IntersectionObserver((entries) => {
      for (const { intersectionRatio, target } of entries) {
        const row = pending.get(target as HTMLLIElement);
        if (intersectionRatio >= 0.2 && row) openRow(row, motion.matches);
      }
    }, { rootMargin: "0px 0px -44px", threshold: 0.2 });

    function prepareRows() {
      observer.disconnect();
      for (const card of pending.keys()) clearStack(card);
      pending.clear();

      if (!motion.matches) {
        for (const [card, animation] of running) {
          animation.stop();
          card.style.removeProperty("transform");
          clearStack(card);
        }
        running.clear();
        return;
      }

      const rows = new Map<number, HTMLLIElement[]>();
      for (const card of items) {
        if (opened.has(card)) continue;
        const row = rows.get(card.offsetTop) ?? [];
        row.push(card);
        rows.set(card.offsetTop, row);
      }

      for (const cards of rows.values()) {
        const first = cards[0];
        const last = cards[cards.length - 1];
        if (!first || !last) continue;
        if (first.getBoundingClientRect().top < window.innerHeight - 44) {
          cards.forEach((card) => opened.add(card));
          continue;
        }

        // Use the rendered row so the stack follows the grid at each breakpoint.
        const center = (first.offsetLeft + last.offsetLeft + last.offsetWidth) / 2;
        const row = cards.map((card, index) => ({
          card,
          x: (center - card.offsetLeft - card.offsetWidth / 2) * 0.88,
          y: 30 + index * 10,
          rotation: (index - (cards.length - 1) / 2) * 7,
        }));

        row.forEach(({ card, x, y, rotation }, index) => {
          card.style.setProperty("--stack-x", `${x}px`);
          card.style.setProperty("--stack-y", `${y}px`);
          card.style.setProperty("--stack-angle", `${rotation}deg`);
          card.style.setProperty("--stack-layer", String(row.length - index));
          card.dataset["stack"] = "waiting";
          pending.set(card, row);
          observer.observe(card);
        });
      }
    }

    function revealFocusedCard(event: FocusEvent) {
      const card = (event.target as HTMLElement).closest<HTMLLIElement>(".listing-grid > li");
      const row = card && pending.get(card);
      if (row) openRow(row, false);
    }

    const resize = new ResizeObserver(([entry]) => {
      if (!entry || entry.contentRect.width === gridWidth) return;
      gridWidth = entry.contentRect.width;
      prepareRows();
    });
    resize.observe(list);
    motion.addEventListener("change", prepareRows);
    list.addEventListener("focusin", revealFocusedCard);

    return () => {
      observer.disconnect();
      resize.disconnect();
      motion.removeEventListener("change", prepareRows);
      list.removeEventListener("focusin", revealFocusedCard);
      for (const card of pending.keys()) clearStack(card);
      for (const [card, animation] of running) {
        animation.stop();
        card.style.removeProperty("transform");
        clearStack(card);
      }
      cancelAnimationFrame(tiltFrame.current);
      tiltFrame.current = 0;
    };
  }, [animate, grid]);

  function resetTilt() {
    cancelAnimationFrame(tiltFrame.current);
    tiltFrame.current = 0;
    const card = activeCard.current;
    card?.style.removeProperty("--tilt-x");
    card?.style.removeProperty("--tilt-y");
    activeCard.current = null;
  }

  function steerTilt(event: PointerEvent<HTMLUListElement>) {
    if (event.pointerType !== "mouse" || !(event.target instanceof Element)) return;
    if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;

    const card = event.target.closest<HTMLLIElement>(".listing-grid > li");
    if (card !== activeCard.current) resetTilt();
    if (!card || tiltFrame.current) return;

    activeCard.current = card;
    const { clientX, clientY } = event;
    tiltFrame.current = requestAnimationFrame(() => {
      tiltFrame.current = 0;
      const { left, top, width, height } = card.getBoundingClientRect();
      card.style.setProperty("--tilt-x", `${(0.5 - (clientY - top) / height) * 12}deg`);
      card.style.setProperty("--tilt-y", `${((clientX - left) / width - 0.5) * 12}deg`);
    });
  }

  return (
    <ul
      ref={grid}
      className="catalog-grid listing-grid"
      role="list"
      onPointerMove={steerTilt}
      onPointerLeave={resetTilt}
      onPointerCancel={resetTilt}
    >
      {children}
    </ul>
  );
}
