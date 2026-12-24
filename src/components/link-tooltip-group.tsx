"use client";

import { useLiquidGlass } from "@vepando/liquid-glass-react";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { isWinterSeasonActive } from "@/config/seasonal";
import { cn } from "@/utils/cn";
import styles from "./link-tooltip-group.module.css";

type LinkTooltipGroupProps = {
  children: ReactNode;
  className: string;
  label: string;
};

const triggerSelector = "a[data-tooltip]";

function getTrigger(target: EventTarget) {
  return target instanceof Element
    ? target.closest<HTMLAnchorElement>(triggerSelector)
    : null;
}

export function LinkTooltipGroup({
  children,
  className,
  label,
}: LinkTooltipGroupProps) {
  const tooltipRef = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const hoveredLink = useRef<HTMLAnchorElement>(null);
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
    radius: 8,
    blur: 6,
    tint: "rgba(28, 27, 26, 0.42)",
    specular: 0.16,
    dispersion: 0,
  });

  const setTooltipElement = useCallback(
    (element: HTMLSpanElement | null) => {
      tooltipRef.current = element;
      glass.ref(element);
    },
    [glass.ref],
  );

  function hideTooltip() {
    tooltipRef.current?.removeAttribute("data-show");
  }

  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        tooltipRef.current?.removeAttribute("data-show");
      }
    }

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);

  function showTooltip(group: HTMLElement, link: HTMLAnchorElement) {
    const tooltip = tooltipRef.current;
    const text = textRef.current;
    if (!tooltip || !text) return;

    text.textContent = link.dataset.tooltip ?? "";
    const width = text.offsetWidth;
    const centeredX = link.offsetLeft + (link.offsetWidth - width) / 2;
    const groupLeft = group.getBoundingClientRect().left;
    const minX = 8 - groupLeft;
    const maxX = document.documentElement.clientWidth - 8 - groupLeft - width;
    const x = Math.max(minX, Math.min(centeredX, maxX));
    const isOpening = !tooltip.hasAttribute("data-show");

    // Set the geometry before fading in. An open tooltip can slide and resize.
    if (isOpening) tooltip.style.transition = "none";
    tooltip.style.width = `${width}px`;
    tooltip.style.translate = `${x}px calc(${link.offsetTop}px - 100% - 8px)`;
    if (isOpening) {
      void tooltip.offsetWidth;
      tooltip.style.removeProperty("transition");
    }
    tooltip.setAttribute("data-show", "true");
  }

  return (
    <nav
      className={cn("relative", className)}
      aria-label={label}
      onPointerOver={(event) => {
        if (event.pointerType === "touch") return;

        const link = getTrigger(event.target);
        if (!link) return;
        if (
          event.relatedTarget instanceof Node &&
          link.contains(event.relatedTarget)
        )
          return;

        hoveredLink.current = link;
        showTooltip(event.currentTarget, link);
      }}
      onPointerLeave={(event) => {
        hoveredLink.current = null;
        if (!tooltipRef.current?.hasAttribute("data-show")) return;

        const group = event.currentTarget;
        const focusedLink = group.querySelector<HTMLAnchorElement>(
          `${triggerSelector}:focus-visible`,
        );
        if (focusedLink) showTooltip(group, focusedLink);
        else hideTooltip();
      }}
      onFocus={(event) => {
        const link = getTrigger(event.target);
        if (link?.matches(":focus-visible")) {
          showTooltip(event.currentTarget, link);
        }
      }}
      onBlur={(event) => {
        if (event.currentTarget.contains(event.relatedTarget)) return;
        if (!tooltipRef.current?.hasAttribute("data-show")) return;

        if (hoveredLink.current) {
          showTooltip(event.currentTarget, hoveredLink.current);
        } else {
          hideTooltip();
        }
      }}
    >
      {children}
      <span
        ref={setTooltipElement}
        data-theme={winterActive ? "dark" : undefined}
        style={useGlass ? glass.rootProps.style : undefined}
        className={cn(
          useGlass && glass.rootProps.className,
          styles.tooltip,
          winterActive && styles.tooltipGlass,
          winterActive && isLowEnd && styles.tooltipGlassFallback,
        )}
        aria-hidden="true"
      >
        {useGlass ? (
          glass.wrap(<span ref={textRef} className={styles.text} />)
        ) : (
          <span ref={textRef} className={styles.text} />
        )}
      </span>
    </nav>
  );
}
