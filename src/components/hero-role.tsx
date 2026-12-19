"use client";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
} from "motion/react";
import { useEffect, useRef, useState } from "react";

const roleHoldMs = 3800;
const roleEntranceDelay = 0.16;

const roleMotion: Variants = {
  above: { y: -12, opacity: 0, filter: "blur(5px)" },
  resting: {
    y: [-12, 1.25, -0.5, 0],
    opacity: [0, 0.75, 1],
    filter: ["blur(5px)", "blur(3px)", "blur(0px)"],
    transition: {
      y: {
        delay: roleEntranceDelay,
        duration: 0.36,
        times: [0, 0.65, 0.83, 1],
        ease: ["easeOut", "easeInOut", "easeOut"],
      },
      opacity: { delay: roleEntranceDelay, duration: 0.27, times: [0, 0.4, 1] },
      filter: { delay: roleEntranceDelay, duration: 0.32, times: [0, 0.45, 1] },
    },
  },
  below: {
    y: 12,
    opacity: [1, 0.8, 0],
    filter: ["blur(0px)", "blur(3.5px)", "blur(5px)"],
    transition: {
      duration: 0.26,
      y: { ease: "easeIn" },
      opacity: { times: [0, 0.45, 1] },
      filter: { times: [0, 0.32, 1] },
    },
  },
};

type HeroRoleProps = {
  roles: readonly [string, ...string[]];
};

export function HeroRole({ roles }: HeroRoleProps) {
  const [roleIndex, setRoleIndex] = useState(0);
  const reduceMotion = useReducedMotion();
  const badgeRef = useRef<HTMLSpanElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const primaryRole = roles[0];
  const role = roles[roleIndex] ?? primaryRole;

  useEffect(() => {
    if (reduceMotion || roles.length < 2) return;

    const timer = window.setInterval(() => {
      setRoleIndex((index) => (index + 1) % roles.length);
    }, roleHoldMs);
    return () => window.clearInterval(timer);
  }, [reduceMotion, roles.length]);

  useEffect(() => {
    const badge = badgeRef.current;
    const measure = measureRef.current;
    if (!badge || !measure) return;

    // Measure the label in the active font and at the current breakpoint.
    const updateWidth = () => {
      badge.style.width = `${measure.getBoundingClientRect().width}px`;
    };
    updateWidth();

    const observer = new ResizeObserver(updateWidth);
    observer.observe(measure);
    return () => observer.disconnect();
  }, []);

  return (
    <p className="text-sm text-secondary max-sm:-ms-0.5">
      <span className="sr-only">{primaryRole}</span>
      <span
        ref={badgeRef}
        aria-hidden="true"
        className="relative inline-flex max-w-full overflow-hidden rounded-lg bg-white/[0.045] align-top shadow-[0_1px_2px_rgb(0_0_0/0.5),0_5px_12px_-4px_rgb(0_0_0/0.55)] transition-[width] delay-50 duration-400 ease-out max-sm:inset-shadow-[0_0_0_1px_rgb(255_255_255/0.11)] motion-reduce:transition-none"
      >
        <span
          ref={measureRef}
          className="invisible shrink-0 px-2.5 py-0.5 whitespace-nowrap"
        >
          {role}
        </span>
        <AnimatePresence initial={false}>
          <motion.span
            key={role}
            className="absolute top-0 left-0 px-2.5 py-0.5 whitespace-nowrap"
            variants={roleMotion}
            initial="above"
            animate="resting"
            exit="below"
          >
            {role}
          </motion.span>
        </AnimatePresence>
      </span>
    </p>
  );
}
