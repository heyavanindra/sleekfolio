"use client";

import { useLiquidGlass } from "@vepando/liquid-glass-react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
} from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { isWinterSeasonActive } from "@/config/seasonal";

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
  const [isLowEnd, setIsLowEnd] = useState(false);
  const winterActive = isWinterSeasonActive();
  const reduceMotion = useReducedMotion();
  const badgeRef = useRef<HTMLSpanElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const primaryRole = roles[0];
  const role = roles[roleIndex] ?? primaryRole;

  useEffect(() => {
    const conn = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const lowCores =
      typeof navigator.hardwareConcurrency === "number" &&
      navigator.hardwareConcurrency <= 4;
    if (conn?.saveData || (coarse && lowCores)) {
      setIsLowEnd(true);
    }
  }, []);

  const useGlass = winterActive && !isLowEnd;

  const glass = useLiquidGlass({
    variant: useGlass ? "clear" : "identity",
    radius: 8,
    blur: 4,
    tint: "rgba(27, 26, 24, 0.45)",
    specular: 0.18,
    dispersion: 0,
  });

  const setBadgeElement = useCallback(
    (element: HTMLSpanElement | null) => {
      badgeRef.current = element;
      glass.ref(element);
    },
    [glass.ref],
  );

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

  const inner = (
    <>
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
    </>
  );

  return (
    <p className="text-sm text-secondary max-sm:-ms-0.5">
      <span className="sr-only">{primaryRole}</span>
      <span
        ref={useGlass ? setBadgeElement : badgeRef}
        data-theme={winterActive ? "dark" : undefined}
        style={useGlass ? glass.rootProps.style : undefined}
        aria-hidden="true"
        className={`relative inline-flex max-w-full overflow-hidden rounded-lg align-top transition-[width] delay-50 duration-400 ease-out motion-reduce:transition-none ${
          winterActive
            ? `shadow-[0_4px_16px_-4px_rgba(0,0,0,0.75),inset_0_0_0_1px_rgba(255,255,255,0.09)] ${
                useGlass
                  ? glass.rootProps.className
                  : "bg-[#1b1a18]/85 backdrop-blur-md"
              }`
            : "bg-white/[0.045] shadow-[0_2px_3px_rgb(0_0_0/0.45),0_6px_12px_-3px_rgb(0_0_0/0.65)]"
        }`}
      >
        {useGlass
          ? glass.wrap(
              <span className="relative inline-flex h-full w-full items-center">
                {inner}
              </span>,
            )
          : inner}
      </span>
    </p>
  );
}
