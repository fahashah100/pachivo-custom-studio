import { domAnimation, LazyMotion, m, MotionConfig, useReducedMotion } from "framer-motion";
import type { ComponentProps, ReactNode } from "react";

export const spring = { type: "spring", stiffness: 245, damping: 15 } as const;

export function StoreMotion({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={spring}>
      <LazyMotion features={domAnimation} strict>{children}</LazyMotion>
    </MotionConfig>
  );
}

const elements = {
  div: m.div, section: m.section, header: m.header, h1: m.h1, h2: m.h2,
  p: m.p, li: m.li, figure: m.figure,
};

export function Reveal({
  as = "div", children, className, id, "aria-labelledby": labelledBy, delay = 0, hero = false,
}: {
  as?: keyof typeof elements;
  children: ReactNode;
  className?: string;
  id?: string;
  "aria-labelledby"?: string;
  delay?: number;
  hero?: boolean;
}) {
  const reducedMotion = useReducedMotion();
  const Element = elements[as];
  const arrival = reducedMotion ? undefined : {
    y: [hero ? 16 : 26, 0],
    scale: [hero ? 0.98 : 0.94, 1],
    opacity: [hero ? 0.8 : 0.55, 1],
    transition: { ...spring, delay, opacity: { duration: 0.3, delay } },
  };

  return (
    <Element
      id={id}
      className={className}
      aria-labelledby={labelledBy}
      initial={false}
      {...(arrival ? { whileInView: arrival } : {})}
      viewport={{ once: true, amount: 0.12 }}
    >
      {children}
    </Element>
  );
}

const lift = { y: -4, scale: 1.035 };
const press = { y: 1, scale: 0.96 };

export function MotionButton(props: ComponentProps<typeof m.button>) {
  const reducedMotion = useReducedMotion();
  const still = reducedMotion || props.disabled;
  return <m.button {...(still ? {} : { whileHover: lift, whileTap: press })} {...props} />;
}

export function MotionAnchor(props: ComponentProps<typeof m.a>) {
  const reducedMotion = useReducedMotion();
  return <m.a {...(reducedMotion ? {} : { whileHover: lift, whileTap: press })} {...props} />;
}
