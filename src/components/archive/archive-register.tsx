"use client";

import { LinkSquare02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import type { KeyboardEvent, SVGProps } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SoundFeedback } from "@/components/sound-feedback";
import type { ArchiveEntry } from "@/types/archive";

interface ArchiveRegisterProps {
  entries: ArchiveEntry[];
}

type ArchiveTabId = "all" | "engineering" | "design" | "videos";

const ARCHIVE_TABS: readonly { id: ArchiveTabId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "engineering", label: "Engineering" },
  { id: "design", label: "Design" },
  { id: "videos", label: "Videos" },
] as const;

const TAB_EASE = [0.23, 1, 0.32, 1] as const;

function parseTabId(value: string | null): ArchiveTabId {
  if (
    value === "engineering" ||
    value === "design" ||
    value === "videos" ||
    value === "all"
  ) {
    return value;
  }
  return "all";
}

function matchesTab(entry: ArchiveEntry, tab: ArchiveTabId): boolean {
  switch (tab) {
    case "all":
      return true;
    case "engineering":
      return entry.category === "engineering";
    case "design":
      return entry.category === "design";
    case "videos":
      return entry.type === "VIDEO";
  }
}

function formatEditorialDate(isoDate: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      day: "numeric",
      month: "long",
      timeZone: "UTC",
      year: "numeric",
    }).format(new Date(isoDate));
  } catch {
    return isoDate;
  }
}

function toIsoDateTime(isoDate: string): string {
  const parsed = new Date(isoDate);
  return Number.isNaN(parsed.getTime()) ? isoDate : parsed.toISOString();
}

function formatSourceDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function ArchiveRegister({ entries }: ArchiveRegisterProps) {
  const [activeTab, setActiveTab] = useState<ArchiveTabId>("all");
  const [hoveredTab, setHoveredTab] = useState<ArchiveTabId | null>(null);
  const [panelMinHeight, setPanelMinHeight] = useState<number>(0);
  const shouldReduceMotion = useReducedMotion();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const initialTab = parseTabId(
      new URLSearchParams(window.location.search).get("tab"),
    );
    if (initialTab !== "all") {
      setActiveTab(initialTab);
    }
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setPanelMinHeight(0);
    };
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const tabCounts = useMemo(() => {
    const counts: Record<ArchiveTabId, number> = {
      all: entries.length,
      engineering: 0,
      design: 0,
      videos: 0,
    };
    for (const entry of entries) {
      if (entry.category === "engineering") counts.engineering += 1;
      if (entry.category === "design") counts.design += 1;
      if (entry.type === "VIDEO") counts.videos += 1;
    }
    return counts;
  }, [entries]);

  const filteredEntries = useMemo(
    () => entries.filter((entry) => matchesTab(entry, activeTab)),
    [activeTab, entries],
  );

  const selectTab = useCallback((tab: ArchiveTabId) => {
    const currentHeight = panelRef.current?.offsetHeight ?? 0;
    if (currentHeight > 0) {
      setPanelMinHeight((prev) => Math.max(prev, currentHeight));
    }
    setActiveTab(tab);
  }, []);

  const handleTabKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
      let nextIndex: number | null = null;
      if (event.key === "ArrowRight") {
        nextIndex = (index + 1) % ARCHIVE_TABS.length;
      } else if (event.key === "ArrowLeft") {
        nextIndex = (index - 1 + ARCHIVE_TABS.length) % ARCHIVE_TABS.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = ARCHIVE_TABS.length - 1;
      }

      if (nextIndex === null) return;
      event.preventDefault();
      const nextTab = ARCHIVE_TABS[nextIndex];
      selectTab(nextTab.id);
      tabRefs.current[nextIndex]?.focus();
    },
    [selectTab],
  );

  const activeTabLabel =
    ARCHIVE_TABS.find((t) => t.id === activeTab)?.label ?? "All";

  return (
    <div>
      {/* Segmented sliding tab bar */}
      <div
        role="tablist"
        aria-label="Filter archive entries"
        onMouseLeave={() => setHoveredTab(null)}
        className="mb-7 inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full border border-white/[0.07] bg-[#0a0909] p-[3px] shadow-[inset_0_2px_4px_rgba(0,0,0,0.8),inset_0_1px_1px_rgba(0,0,0,0.9),0_1px_0_0_rgba(255,255,255,0.05)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {ARCHIVE_TABS.map((tab, index) => {
          const isActive = activeTab === tab.id;
          const isHovered = hoveredTab === tab.id;
          const count = tabCounts[tab.id];

          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              type="button"
              role="tab"
              id={`archive-tab-${tab.id}`}
              aria-selected={isActive}
              aria-controls="archive-tabpanel"
              tabIndex={isActive ? 0 : -1}
              onClick={() => selectTab(tab.id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
              onMouseEnter={() => setHoveredTab(tab.id)}
              className={`relative isolate inline-flex h-8 shrink-0 cursor-pointer touch-manipulation items-center gap-1.5 rounded-full px-3.5 text-[13.5px] font-medium tracking-[-0.01em] select-none outline-none transition-[color,transform] duration-150 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-accent ${
                isActive
                  ? "text-[#f3f2f0]"
                  : "text-[#8c8b89] hover:text-[#d4d3d0]"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId={shouldReduceMotion ? undefined : "archive-tab-pill"}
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
                      shouldReduceMotion ? undefined : "archive-tab-hover-pill"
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
              {count > 0 && (
                <span
                  className={`relative z-10 font-mono text-[11px] tabular-nums ${
                    isActive ? "text-white/55" : "text-white/35"
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tabpanel content */}
      <div
        ref={panelRef}
        id="archive-tabpanel"
        role="tabpanel"
        aria-labelledby={`archive-tab-${activeTab}`}
        style={
          panelMinHeight > 0 ? { minHeight: `${panelMinHeight}px` } : undefined
        }
      >
        {filteredEntries.length === 0 ? (
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { duration: 0.16, ease: TAB_EASE }
            }
            className="rounded-2xl border border-dashed border-white/[0.1] bg-[#141312]/60 px-6 py-12 text-center"
          >
            <p className="font-mono text-[11px] tracking-wider text-secondary/75 uppercase">
              {activeTab}
            </p>
            <p className="mt-2 text-base font-medium text-foreground">
              Nothing in {activeTabLabel} yet.
            </p>
            <p className="mt-1 text-sm text-secondary">
              Curated links will show up here as they&apos;re added.
            </p>
            {activeTab !== "all" && entries.length > 0 && (
              <button
                type="button"
                onClick={() => selectTab("all")}
                className="mt-5 inline-flex h-8 cursor-pointer touch-manipulation items-center rounded-full border border-white/[0.09] bg-white/[0.05] px-3.5 text-xs font-medium text-foreground outline-none transition-[background-color,transform] duration-150 hover:bg-white/[0.1] active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-accent"
              >
                View all entries
              </button>
            )}
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {filteredEntries.map((entry) => {
              const domain = formatSourceDomain(entry.sourceUrl);
              const isVideo = entry.type === "VIDEO";

              return (
                <motion.div
                  key={entry.number}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={
                    shouldReduceMotion
                      ? { duration: 0 }
                      : { duration: 0.16, ease: TAB_EASE }
                  }
                >
                  <SoundFeedback>
                    <a
                      href={entry.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block h-full rounded-2xl outline-none transition-transform duration-150 ease-out active:scale-[0.985] focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <article className="group flex h-full flex-col rounded-2xl bg-[#141312] text-foreground shadow-[0_12px_32px_-12px_rgba(0,0,0,0.6),inset_0_1px_0_0_rgba(255,255,255,0.05)] ring-1 ring-white/[0.09] transition-[box-shadow,ring-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:ring-white/[0.18]">
                        <div className="p-1 pb-0">
                          <div className="relative aspect-video overflow-hidden rounded-xl bg-white/[0.03]">
                            {entry.image ? (
                              <>
                                <Image
                                  src={entry.image}
                                  alt={entry.title}
                                  fill
                                  sizes="(max-width: 640px) 100vw, 336px"
                                  className="object-cover transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                                />
                                {isVideo && (
                                  <span
                                    className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex size-8 items-center justify-center rounded-full border border-white/15 bg-[#141312]/85 text-foreground shadow-md backdrop-blur-sm"
                                    aria-hidden="true"
                                  >
                                    <PlayIcon className="ml-0.5 size-3.5" />
                                  </span>
                                )}
                              </>
                            ) : (
                              <div className="relative flex size-full flex-col justify-between bg-gradient-to-br from-[#1b1a18] via-[#151413] to-[#11100f] p-3.5">
                                <span
                                  className="pointer-events-none absolute right-3 bottom-1 font-mono text-6xl font-medium tracking-tight text-white/[0.045] select-none"
                                  aria-hidden="true"
                                >
                                  {entry.number}
                                </span>
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-mono text-[11px] tracking-wider text-secondary/80">
                                    № {entry.number}
                                  </span>
                                  <span className="inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] tracking-wider text-secondary uppercase">
                                    {isVideo && (
                                      <PlayIcon
                                        className="size-2.5 text-foreground/80"
                                        aria-hidden="true"
                                      />
                                    )}
                                    {entry.type}
                                  </span>
                                </div>
                                <div className="inline-flex items-center gap-1.5 font-mono text-xs text-secondary/90">
                                  <HugeiconsIcon
                                    icon={LinkSquare02Icon}
                                    size={13}
                                    strokeWidth={1.8}
                                    className="shrink-0 text-secondary/80 transition-colors group-hover:text-foreground"
                                  />
                                  <span className="truncate">{domain}</span>
                                </div>
                              </div>
                            )}
                            <div
                              className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-white/15"
                              aria-hidden="true"
                            />
                          </div>
                        </div>

                        <div className="flex flex-1 flex-col gap-2 px-4 pt-4 pb-6">
                          <div className="flex items-center justify-between gap-2 text-sm text-secondary">
                            <time
                              className="block tabular-nums"
                              dateTime={toIsoDateTime(entry.dateAdded)}
                            >
                              {formatEditorialDate(entry.dateAdded)}
                            </time>
                            {entry.image && (
                              <HugeiconsIcon
                                icon={LinkSquare02Icon}
                                size={14}
                                strokeWidth={1.8}
                                className="shrink-0 text-secondary/80 transition-colors group-hover:text-foreground"
                              />
                            )}
                          </div>

                          <h2 className="text-lg/tight font-medium tracking-[-0.01em] text-foreground text-balance">
                            {entry.title}
                          </h2>
                        </div>
                      </article>
                    </a>
                  </SoundFeedback>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function PlayIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M4.5 3.25a.75.75 0 0 1 1.13-.65l7.5 4.75a.75.75 0 0 1 0 1.3l-7.5 4.75A.75.75 0 0 1 4.5 12.75V3.25Z" />
    </svg>
  );
}
