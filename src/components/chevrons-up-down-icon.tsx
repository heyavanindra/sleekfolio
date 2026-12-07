"use client";

import { motion, useAnimation, useReducedMotion } from "motion/react";
import { forwardRef, useCallback, useImperativeHandle, useRef } from "react";
import { cn } from "@/utils/cn";

export interface ChevronsUpDownIconHandle {
  startAnimation: () => void;
  stopAnimation: () => void;
}

interface ChevronsUpDownIconProps {
  className?: string;
  duration?: number;
  size?: number;
  strokeWidth?: number;
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export const ChevronsUpDownIcon = forwardRef<
  ChevronsUpDownIconHandle,
  ChevronsUpDownIconProps
>(function ChevronsUpDownIcon(
  { className, duration = 0.2, size = 16, strokeWidth = 1.9 },
  ref,
) {
  const topControls = useAnimation();
  const bottomControls = useAnimation();
  const shouldReduceMotion = useReducedMotion();
  const isControlledRef = useRef(false);

  const transition = shouldReduceMotion
    ? { duration: 0 }
    : { duration, ease: EASE_OUT };

  const startAnimation = useCallback(() => {
    isControlledRef.current = true;
    void topControls.start({
      y: 1.5,
      scaleY: -1,
      transition,
    });
    void bottomControls.start({
      y: -1.5,
      scaleY: -1,
      transition,
    });
  }, [bottomControls, topControls, transition]);

  const stopAnimation = useCallback(() => {
    isControlledRef.current = true;
    void topControls.start({
      y: 0,
      scaleY: 1,
      transition,
    });
    void bottomControls.start({
      y: 0,
      scaleY: 1,
      transition,
    });
  }, [bottomControls, topControls, transition]);

  useImperativeHandle(
    ref,
    () => ({
      startAnimation,
      stopAnimation,
    }),
    [startAnimation, stopAnimation],
  );

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <motion.path
        d="m7 9 5-5 5 5"
        initial={{ y: 0, scaleY: 1 }}
        animate={topControls}
        style={{ transformBox: "fill-box", transformOrigin: "center" }}
      />
      <motion.path
        d="m7 15 5 5 5-5"
        initial={{ y: 0, scaleY: 1 }}
        animate={bottomControls}
        style={{ transformBox: "fill-box", transformOrigin: "center" }}
      />
    </svg>
  );
});
