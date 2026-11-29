"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { KeyboardEvent } from "react";
import { useCallback, useRef, useState } from "react";
import { cn } from "@/utils/cn";

export type DepthTabItem<T extends string = string> = {
  id: T;
  label: string;
  count?: number;
};

export type DepthTabsProps<T extends string = string> = {
  tabs: readonly DepthTabItem<T>[];
  value: T;
  onValueChange: (value: T) => void;
  ariaLabel?: string;
  layoutIdPrefix?: string;
  controlsId?: string;
  idPrefix?: string;
  className?: string;
};

export function DepthTabs<T extends string = string>({
  tabs,
  value,
  onValueChange,
  ariaLabel = "Tabs",
  layoutIdPrefix = "depth-tabs",
  controlsId,
  idPrefix,
  className,
}: DepthTabsProps<T>) {
  const [hoveredTab, setHoveredTab] = useState<T | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
      if (tabs.length === 0) return;

      let nextIndex: number | null = null;
      if (event.key === "ArrowRight") {
        nextIndex = (index + 1) % tabs.length;
      } else if (event.key === "ArrowLeft") {
        nextIndex = (index - 1 + tabs.length) % tabs.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = tabs.length - 1;
      }

      if (nextIndex === null) return;
      event.preventDefault();
      const nextTab = tabs[nextIndex];
      onValueChange(nextTab.id);
      tabRefs.current[nextIndex]?.focus();
    },
    [onValueChange, tabs],
  );

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      onMouseLeave={() => setHoveredTab(null)}
      className={cn(
        "inline-flex max-w-full shrink-0 items-center gap-0.5 overflow-x-auto rounded-full border border-white/[0.07] bg-[#0a0909] p-[3px] shadow-[inset_0_2px_4px_rgba(0,0,0,0.8),inset_0_1px_1px_rgba(0,0,0,0.9),0_1px_0_0_rgba(255,255,255,0.05)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        className,
      )}
    >
      {tabs.map((tab, index) => {
        const isActive = value === tab.id;
        const isHovered = hoveredTab === tab.id;
        const hasCount = typeof tab.count === "number" && tab.count > 0;

        return (
          <button
            key={tab.id}
            ref={(el) => {
              tabRefs.current[index] = el;
            }}
            type="button"
            role="tab"
            id={idPrefix ? `${idPrefix}-${tab.id}` : undefined}
            aria-selected={isActive}
            aria-controls={controlsId}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onValueChange(tab.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            onMouseEnter={() => setHoveredTab(tab.id)}
            className={cn(
              "relative isolate inline-flex h-8 shrink-0 cursor-pointer touch-manipulation items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[13.5px] font-medium tracking-[-0.01em] select-none outline-none transition-[color,transform] duration-150 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-accent",
              isActive
                ? "text-[#f3f2f0]"
                : "text-[#8c8b89] hover:text-[#d4d3d0]",
            )}
          >
            {isActive && (
              <motion.span
                layoutId={
                  shouldReduceMotion ? undefined : `${layoutIdPrefix}-pill`
                }
                className="absolute inset-0 -z-10 rounded-full bg-gradient-to-b from-[#2b2a28] to-[#1d1c1b] shadow-[0_2px_6px_rgba(0,0,0,0.65),0_1px_2px_rgba(0,0,0,0.85),0_0_0_1px_rgba(255,255,255,0.09),inset_0_1px_0_0_rgba(255,255,255,0.16),inset_0_-1px_0_0_rgba(0,0,0,0.35)]"
                transition={
                  shouldReduceMotion
                    ? { duration: 0.12 }
                    : { type: "spring", duration: 0.28, bounce: 0 }
                }
                aria-hidden="true"
              />
            )}
            <AnimatePresence>
              {isHovered && !isActive && (
                <motion.span
                  layoutId={
                    shouldReduceMotion
                      ? undefined
                      : `${layoutIdPrefix}-hover-pill`
                  }
                  className="absolute inset-0 -z-10 rounded-full bg-white/[0.04]"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    type: "spring",
                    duration: 0.2,
                    bounce: 0,
                  }}
                  aria-hidden="true"
                />
              )}
            </AnimatePresence>
            <span className="relative z-10">{tab.label}</span>
            {hasCount && (
              <span
                className={cn(
                  "relative z-10 font-mono text-[11px] tabular-nums",
                  isActive ? "text-white/55" : "text-white/35",
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
