export type CraftFile = {
  filename: string;
  code: string;
};

export type CraftItem = {
  id: string;
  number: string;
  title: string;
  description: string;
  dependencies: string[];
  installCommand: string;
  tags: string[];
  files: CraftFile[];
};

const DEPTH_TABS_SOURCE = `"use client";

import { useLiquidGlass } from "@vepando/liquid-glass-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  type KeyboardEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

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
  className?: string;
};

export function DepthTabs<T extends string = string>({
  tabs,
  value,
  onValueChange,
  ariaLabel = "Tabs",
  layoutIdPrefix = "depth-tabs",
  className = "",
}: DepthTabsProps<T>) {
  const [hoveredTab, setHoveredTab] = useState<T | null>(null);
  const [isLowEnd, setIsLowEnd] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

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

  const useGlass = !isLowEnd;

  const glass = useLiquidGlass({
    variant: useGlass ? "clear" : "identity",
    radius: 999,
    blur: 4,
    tint: "rgba(24, 23, 22, 0.36)",
    specular: 0.2,
    dispersion: 0,
  });

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
      if (tabs.length === 0) return;

      let nextIndex: number | null = null;
      if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
      else if (event.key === "ArrowLeft")
        nextIndex = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = tabs.length - 1;

      if (nextIndex === null) return;
      event.preventDefault();
      onValueChange(tabs[nextIndex].id);
      tabRefs.current[nextIndex]?.focus();
    },
    [onValueChange, tabs],
  );

  const tablist = (
    <div
      role="tablist"
      aria-label={ariaLabel}
      onPointerLeave={() => setHoveredTab(null)}
      className="flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full p-[3px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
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
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onValueChange(tab.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") {
                setHoveredTab(tab.id);
              }
            }}
            className={\`relative isolate inline-flex h-8 shrink-0 cursor-pointer touch-manipulation items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[13.5px] font-medium tracking-[-0.01em] select-none outline-none transition-[color,transform] duration-150 motion-safe:active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/30 \${
              isActive
                ? "text-[#f5f4f2]"
                : "text-[#9b9a98] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#e5e4e2]"
            }\`}
          >
            {isActive && (
              <motion.span
                layoutId={
                  shouldReduceMotion ? undefined : \`\${layoutIdPrefix}-pill\`
                }
                className="pointer-events-none absolute inset-0 -z-10 rounded-full bg-gradient-to-b from-white/[0.15] via-white/[0.09] to-white/[0.06] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.26),inset_0_-1px_0_0_rgba(255,255,255,0.05),inset_0_0_0_1px_rgba(255,255,255,0.11)]"
                transition={
                  shouldReduceMotion
                    ? { duration: 0.12 }
                    : { type: "spring", duration: 0.3, bounce: 0 }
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
                      : \`\${layoutIdPrefix}-hover-pill\`
                  }
                  className="pointer-events-none absolute inset-0 -z-10 rounded-full bg-white/[0.06]"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={
                    shouldReduceMotion
                      ? { duration: 0.1 }
                      : { type: "spring", duration: 0.22, bounce: 0 }
                  }
                  aria-hidden="true"
                />
              )}
            </AnimatePresence>
            <span className="relative z-10">{tab.label}</span>
            {hasCount && (
              <span
                className={\`relative z-10 text-[11px] tabular-nums transition-colors duration-150 \${
                  isActive ? "text-white/60" : "text-white/40"
                }\`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );

  return (
    <div
      ref={useGlass ? glass.ref : undefined}
      data-theme="dark"
      style={useGlass ? glass.rootProps.style : undefined}
      className={\`relative inline-grid max-w-full shrink-0 grid-cols-[minmax(0,1fr)] rounded-full align-top \${
        useGlass
          ? glass.rootProps.className
          : "bg-[#141312]/80 ring-1 ring-inset ring-white/[0.08] backdrop-blur-md"
      } \${className}\`}
    >
      {useGlass ? glass.wrap(tablist) : tablist}
    </div>
  );
}`;

const DEPTH_TABS_USAGE = `"use client";

import { useState } from "react";
import { DepthTabs } from "./depth-tabs";

const TABS = [
  { id: "queue", label: "Queue", count: 3 },
  { id: "schedule", label: "Schedule" },
  { id: "send-now", label: "Send Now" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function Example() {
  const [tab, setTab] = useState<TabId>("queue");

  return (
    <DepthTabs
      tabs={TABS}
      value={tab}
      onValueChange={setTab}
      ariaLabel="Delivery mode"
      layoutIdPrefix="delivery-mode"
    />
  );
}`;

export const craftsData: CraftItem[] = [
  {
    id: "depth-tabs",
    number: "01",
    title: "Depth Tabs",
    description:
      "Liquid Glass segmented control with a luminous inset sliding pill, pointer-aware hover state, and full keyboard navigation.",
    dependencies: ["motion", "@vepando/liquid-glass-react"],
    installCommand: "npm install motion @vepando/liquid-glass-react",
    tags: ["Liquid Glass", "motion/react", "Tailwind CSS", "WAI-ARIA"],
    files: [
      {
        filename: "depth-tabs.tsx",
        code: DEPTH_TABS_SOURCE,
      },
      {
        filename: "usage.tsx",
        code: DEPTH_TABS_USAGE,
      },
    ],
  },
];
