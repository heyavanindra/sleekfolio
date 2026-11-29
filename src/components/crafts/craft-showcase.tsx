"use client";

import type { SVGProps } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { DepthTabs } from "@/components/crafts/depth-tabs";
import type { CraftItem } from "@/data/crafts";
import { cn } from "@/utils/cn";

type ViewMode = "preview" | "code";

const VIEW_TABS = [
  { id: "preview" as const, label: "Preview" },
  { id: "code" as const, label: "Code" },
] as const;

const DEMO_TABS = [
  { id: "queue" as const, label: "Queue", count: 3 },
  { id: "schedule" as const, label: "Schedule" },
  { id: "send-now" as const, label: "Send Now" },
] as const;

type DemoTabId = (typeof DEMO_TABS)[number]["id"];

function DepthTabsDemo() {
  const [selected, setSelected] = useState<DemoTabId>("queue");

  return (
    <div className="flex w-full max-w-full items-center justify-center px-3">
      <DepthTabs
        tabs={DEMO_TABS}
        value={selected}
        onValueChange={setSelected}
        ariaLabel="Depth Tabs interactive demo"
        layoutIdPrefix="craft-demo-depth-tabs"
      />
    </div>
  );
}

function renderCraftPreview(craftId: string) {
  switch (craftId) {
    case "depth-tabs":
      return <DepthTabsDemo />;
    default:
      return null;
  }
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback handled below
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

type CraftShowcaseProps = {
  craft: CraftItem;
};

export function CraftShowcase({ craft }: CraftShowcaseProps) {
  const [view, setView] = useState<ViewMode>("preview");
  const [activeFileIndex, setActiveFileIndex] = useState(0);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedInstall, setCopiedInstall] = useState(false);

  const codeTimerRef = useRef<number | null>(null);
  const installTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (codeTimerRef.current !== null) {
        window.clearTimeout(codeTimerRef.current);
      }
      if (installTimerRef.current !== null) {
        window.clearTimeout(installTimerRef.current);
      }
    };
  }, []);

  const currentFile = craft.files[activeFileIndex] ?? craft.files[0];

  const handleCopyCode = useCallback(async () => {
    if (!currentFile) return;
    const ok = await copyText(currentFile.code);
    if (!ok) return;

    setCopiedCode(true);
    if (codeTimerRef.current !== null) {
      window.clearTimeout(codeTimerRef.current);
    }
    codeTimerRef.current = window.setTimeout(() => {
      setCopiedCode(false);
      codeTimerRef.current = null;
    }, 1800);
  }, [currentFile]);

  const handleCopyInstall = useCallback(async () => {
    const ok = await copyText(craft.installCommand);
    if (!ok) return;

    setCopiedInstall(true);
    if (installTimerRef.current !== null) {
      window.clearTimeout(installTimerRef.current);
    }
    installTimerRef.current = window.setTimeout(() => {
      setCopiedInstall(false);
      installTimerRef.current = null;
    }, 1800);
  }, [craft.installCommand]);

  return (
    <article className="min-w-0 rounded-2xl bg-[#141312] text-foreground shadow-[0_12px_32px_-12px_rgba(0,0,0,0.6),inset_0_1px_0_0_rgba(255,255,255,0.05)] ring-1 ring-white/[0.09]">
      {/* Header */}
      <div className="px-4 pt-4 pb-3.5">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="font-mono text-[11px] tracking-wider text-secondary/75">
              {craft.number}
            </span>
            <h2 className="text-lg/tight font-medium tracking-[-0.01em] text-foreground">
              {craft.title}
            </h2>
          </div>

          <DepthTabs
            tabs={VIEW_TABS}
            value={view}
            onValueChange={setView}
            ariaLabel={`${craft.title} view mode`}
            layoutIdPrefix={`${craft.id}-view`}
            controlsId={`${craft.id}-stage`}
            idPrefix={`${craft.id}-view-tab`}
            className="shrink-0"
          />
        </div>

        <p className="mt-2 text-[13.5px] leading-relaxed text-secondary text-pretty">
          {craft.description}
        </p>
      </div>

      {/* Concentric inner stage */}
      <div className="min-w-0 px-1">
        <div
          id={`${craft.id}-stage`}
          role="tabpanel"
          aria-labelledby={`${craft.id}-view-tab-${view}`}
          className="min-w-0 overflow-hidden rounded-xl bg-[#0e0d0c] ring-1 ring-inset ring-white/[0.08]"
        >
          {view === "preview" ? (
            <div className="flex min-h-[240px] w-full items-center justify-center bg-[radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:18px_18px] py-10 sm:min-h-[272px]">
              {renderCraftPreview(craft.id)}
            </div>
          ) : (
            <div className="flex flex-col">
              {/* Install bar */}
              <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] bg-[#121110] px-3.5 py-2">
                <div className="flex min-w-0 items-center gap-2 font-mono text-xs text-secondary">
                  <span className="select-none text-white/30">$</span>
                  <code className="truncate text-foreground/90">
                    {craft.installCommand}
                  </code>
                </div>
                <button
                  type="button"
                  onClick={handleCopyInstall}
                  aria-label={
                    copiedInstall
                      ? "Install command copied"
                      : "Copy install command"
                  }
                  className="inline-flex size-7 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-md text-secondary outline-none transition-colors duration-150 hover:bg-white/[0.07] hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <span
                    className="t-icon-swap size-3.5"
                    data-state={copiedInstall ? "b" : "a"}
                  >
                    <span className="t-icon" data-icon="a">
                      <CopyIcon className="size-full" />
                    </span>
                    <span className="t-icon" data-icon="b">
                      <CheckIcon className="size-full text-emerald-400" />
                    </span>
                  </span>
                </button>
              </div>

              {/* File tabs + Copy code button */}
              <div className="flex items-center justify-between gap-2 border-b border-white/[0.07] bg-[#11100f] px-3 py-1.5">
                <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {craft.files.map((file, index) => {
                    const isFileActive = index === activeFileIndex;
                    return (
                      <button
                        key={file.filename}
                        type="button"
                        onClick={() => setActiveFileIndex(index)}
                        className={cn(
                          "cursor-pointer rounded-md px-2.5 py-1 font-mono text-xs transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent",
                          isFileActive
                            ? "bg-white/[0.08] text-foreground"
                            : "text-secondary hover:text-foreground",
                        )}
                      >
                        {file.filename}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleCopyCode}
                  aria-label={
                    copiedCode ? "Component code copied" : "Copy component code"
                  }
                  className="inline-flex h-7 shrink-0 cursor-pointer touch-manipulation items-center gap-1.5 rounded-md border border-white/[0.08] bg-white/[0.04] px-2.5 font-mono text-[11px] font-medium text-secondary outline-none transition-[background-color,color,border-color,transform] duration-150 hover:border-white/[0.15] hover:bg-white/[0.08] hover:text-foreground active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <span
                    className="t-icon-swap size-3.5"
                    data-state={copiedCode ? "b" : "a"}
                  >
                    <span className="t-icon" data-icon="a">
                      <CopyIcon className="size-full" />
                    </span>
                    <span className="t-icon" data-icon="b">
                      <CheckIcon className="size-full text-emerald-400" />
                    </span>
                  </span>
                  <span>{copiedCode ? "Copied" : "Copy"}</span>
                </button>
              </div>

              {/* Scrollable source code */}
              <pre
                translate="no"
                className="max-h-[400px] overflow-auto bg-[#0a0909] p-4 font-mono text-[12.5px] leading-6 text-[#d8d6d2]"
              >
                <code>{currentFile?.code}</code>
              </pre>
            </div>
          )}
        </div>
      </div>

      {/* Footer rail */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {craft.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-white/[0.07] bg-white/[0.03] px-2.5 py-0.5 font-mono text-[11px] text-secondary"
            >
              {tag}
            </span>
          ))}
        </div>

        <button
          type="button"
          onClick={handleCopyCode}
          className="inline-flex h-7 cursor-pointer touch-manipulation items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.04] px-3 font-mono text-[11px] font-medium text-secondary outline-none transition-[background-color,color,border-color,transform] duration-150 hover:border-white/[0.15] hover:bg-white/[0.08] hover:text-foreground active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-accent"
        >
          <span
            className="t-icon-swap size-3.5"
            data-state={copiedCode ? "b" : "a"}
          >
            <span className="t-icon" data-icon="a">
              <CopyIcon className="size-full" />
            </span>
            <span className="t-icon" data-icon="b">
              <CheckIcon className="size-full text-emerald-400" />
            </span>
          </span>
          <span>{copiedCode ? "Copied" : "Copy code"}</span>
        </button>
      </div>
    </article>
  );
}

function CopyIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <title>Copy</title>
      <rect x="5.5" y="5.5" width="7.5" height="7.5" rx="1.5" />
      <path d="M3.5 10.5H3a1.5 1.5 0 0 1-1.5-1.5V3A1.5 1.5 0 0 1 3 1.5h6A1.5 1.5 0 0 1 10.5 3v.5" />
    </svg>
  );
}

function CheckIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <title>Copied</title>
      <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
    </svg>
  );
}
