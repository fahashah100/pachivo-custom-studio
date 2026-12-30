import { useRef, useState } from "react";
import { useMotion } from "./motion-effects";

const number = new Intl.NumberFormat("en-US");

export function StoreFigures({ figures }: {
  figures: { label: string; value: number; suffix: string }[];
}) {
  const list = useRef<HTMLDListElement>(null);
  const [progress, setProgress] = useState(1);

  useMotion(list, ({ gsap }, element) => {
    const count = { progress: 0 };
    setProgress(0);
    gsap.to(count, {
      progress: 1, duration: 1.6, ease: "power2.out",
      onUpdate: () => setProgress(count.progress),
      scrollTrigger: { trigger: element, start: "top 88%", once: true },
    });
  });

  if (!figures.length) return null;
  return (
    <dl className="store-figures" ref={list}>
      {figures.map(({ label, value, suffix }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>
            <span className="sr-only">{number.format(value)}{suffix}</span>
            <span className="figure-value" aria-hidden="true">
              <span className="figure-width">{number.format(value)}{suffix}</span>
              <span className="figure-count">{number.format(suffix === "+" ? Math.floor(value * progress) : value)}{suffix}</span>
            </span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
