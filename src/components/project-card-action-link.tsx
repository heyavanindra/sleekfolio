"use client";

import { useLiquidGlass } from "@vepando/liquid-glass-react";
import { type ReactNode, useEffect, useState } from "react";
import { cn } from "@/utils/cn";

type ProjectCardActionLinkProps = {
  href: string;
  ariaLabel: string;
  tooltip: string;
  hoverTextClassName?: string;
  children: ReactNode;
};

const glassLinkClass =
  "flex size-8 items-center justify-center rounded-full text-secondary outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-accent";

export function ProjectCardActionLink({
  href,
  ariaLabel,
  tooltip,
  hoverTextClassName = "hover:text-foreground",
  children,
}: ProjectCardActionLinkProps) {
  const [isLowEnd, setIsLowEnd] = useState(false);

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
    tint: "rgba(27, 26, 24, 0.45)",
    specular: 0.18,
    dispersion: 0,
    interactive: true,
  });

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
