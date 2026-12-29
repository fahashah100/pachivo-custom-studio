import { Pause, Play } from "lucide-react";
import { useState } from "react";

// A band of moving text. It only moves for visitors who allow animations, and the button stops it.
export function Ticker({ items, label, className = "" }: { items: string[]; label: string; className?: string }) {
  const [paused, setPaused] = useState(false);
  if (!items.length) return null;

  return (
    <div className={`ticker ${className}`} role="group" aria-label={label} {...(paused ? { "data-paused": "" } : {})}>
      <div className="ticker-window">
        <div className="ticker-track">
          {Array.from({ length: 8 }, (_, copy) => (
            <ul className="ticker-set" role="list" key={copy} aria-hidden={copy > 0 ? true : undefined}>
              {items.map((item) => <li key={item}>{item}</li>)}
            </ul>
          ))}
        </div>
      </div>
      <button type="button" className="ticker-toggle" aria-label={paused ? "Play moving text" : "Pause moving text"} onClick={() => setPaused(!paused)}>
        {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
      </button>
    </div>
  );
}
