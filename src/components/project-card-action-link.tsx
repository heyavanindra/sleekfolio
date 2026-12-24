"use client";

import { useLiquidGlass } from "@vepando/liquid-glass-react";
import { type ReactNode, useEffect, useState } from "react";
import { isWinterSeasonActive } from "@/config/seasonal";
import { cn } from "@/utils/cn";

type ProjectCardActionLinkProps = {
  href: string;
  ariaLabel: string;
  tooltip: string;
  hoverTextClassName?: string;
  children: ReactNode;
};

const baseLinkClass =
  "flex size-8 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-secondary outline-none transition-[background-color,border-color,color,transform] duration-150 hover:border-white/[0.15] hover:bg-white/[0.08] active:scale-95 focus-visible:ring-2 focus-visible:ring-accent";

const glassLinkClass =
  "flex size-8 items-center justify-center rounded-full text-secondary outline-none shadow-[0_4px_16px_-4px_rgba(0,0,0,0.75),inset_0_0_0_1px_rgba(255,255,255,0.09)] transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-accent";

export function ProjectCardActionLink({
  href,
  ariaLabel,
  tooltip,
  hoverTextClassName = "hover:text-foreground",
  children,
}: ProjectCardActionLinkProps) {
  const [isLowEnd, setIsLowEnd] = useState(false);
  const winterActive = isWinterSeasonActive();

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
    radius: 999,
    blur: 4,
    tint: "rgba(27, 26, 24, 0.45)",
    specular: 0.18,
    dispersion: 0,
    interactive: true,
  });

  if (winterActive) {
    return (
      <a
        ref={useGlass ? glass.ref : undefined}
        {...(useGlass ? glass.rootProps : undefined)}
        data-theme="dark"
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={ariaLabel}
        data-tooltip={tooltip}
        className={cn(
          useGlass && glass.rootProps.className,
          glassLinkClass,
          hoverTextClassName,
          isLowEnd && "bg-[#1b1a18]/85 backdrop-blur-md",
        )}
      >
        {useGlass
          ? glass.wrap(
              <span className="flex h-full w-full items-center justify-center">
                {children}
              </span>,
            )
          : children}
      </a>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      data-tooltip={tooltip}
      className={cn(baseLinkClass, hoverTextClassName)}
    >
      {children}
    </a>
  );
}
