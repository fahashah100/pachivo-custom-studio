import { animate, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const number = new Intl.NumberFormat("en-US");

export function StoreFigures({ figures }: {
  figures: { label: string; value: number; suffix?: string }[];
}) {
  const list = useRef<HTMLDListElement>(null);
  const inView = useInView(list, { once: true, amount: 0.35 });
  const reducedMotion = useReducedMotion();
  const [progress, setProgress] = useState<number | null>(null);

  useEffect(() => {
    if (!inView || reducedMotion) return;
    const animation = animate(0, 1, {
      duration: 1.3,
      ease: "easeOut",
      onUpdate: setProgress,
    });
    return () => animation.stop();
  }, [inView, reducedMotion]);

  return (
    <dl className="store-figures" ref={list}>
      {figures.map(({ label, value, suffix = "" }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>
            <span className="sr-only">{number.format(value)}{suffix}</span>
            <span className="figure-value" aria-hidden="true">
              <span className="figure-width">{number.format(value)}{suffix}</span>
              <span className="figure-count">{number.format(Math.floor(value * (reducedMotion ? 1 : progress ?? 1)))}{suffix}</span>
            </span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
