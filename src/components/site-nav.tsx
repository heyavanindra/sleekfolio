"use client";

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import { Link } from "next-view-transitions";
import { useEffect, useState } from "react";
import Container from "@/component/container";
import { SiteLogo } from "@/components/site-logo";

const navItems = [
  {
    label: "Work",
    href: "/#work",
  },
  {
    label: "Writing",
    href: "/blog",
  },
  {
    label: "Contact",
    href: "/#contact",
  },
] as const;

const NAV_EASE = [0.23, 1, 0.32, 1] as const;
const SCROLL_ENTER_PX = 24;
const SCROLL_EXIT_PX = 12;

export function SiteNav() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const { scrollY } = useScroll();

  useEffect(() => {
    setIsScrolled(scrollY.get() > SCROLL_ENTER_PX);
  }, [scrollY]);

  useMotionValueEvent(scrollY, "change", (latest) => {
    setIsScrolled((prev) => {
      if (!prev && latest > SCROLL_ENTER_PX) return true;
      if (prev && latest < SCROLL_EXIT_PX) return false;
      return prev;
    });
  });

  const navTransition = shouldReduceMotion
    ? { duration: 0.15, ease: "easeOut" as const }
    : { duration: 0.28, ease: NAV_EASE };

  return (
    <>
      <div className="h-5 md:h-9" aria-hidden="true" />
      <header className="pointer-events-none sticky top-3 z-40 w-full sm:top-4">
        <Container>
          <motion.nav
            initial={false}
            animate={{
              maxWidth: isScrolled && !shouldReduceMotion ? "35rem" : "42rem",
              paddingLeft: isScrolled ? "18px" : "0px",
              paddingRight: isScrolled ? "8px" : "0px",
              borderRadius: isScrolled ? "24px" : "12px",
              backgroundColor: isScrolled
                ? "rgba(20, 19, 18, 0.78)"
                : "rgba(20, 19, 18, 0)",
              borderColor: isScrolled
                ? "rgba(255, 255, 255, 0.09)"
                : "rgba(255, 255, 255, 0)",
              boxShadow: isScrolled
                ? "0 12px 32px -8px rgba(0, 0, 0, 0.65), 0 4px 12px -2px rgba(0, 0, 0, 0.45), inset 0 1px 0 0 rgba(255, 255, 255, 0.07)"
                : "0 0 0 0 rgba(0, 0, 0, 0), 0 0 0 0 rgba(0, 0, 0, 0), inset 0 1px 0 0 rgba(255, 255, 255, 0)",
            }}
            transition={navTransition}
            className={`pointer-events-auto mx-auto flex h-12 w-full items-center justify-between border border-solid ${
              isScrolled ? "backdrop-blur-md backdrop-saturate-150" : ""
            }`}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            <Link
              href="/"
              aria-label="Avanindra Tiwari home"
              className="site-brand-mark shrink-0"
              onMouseEnter={() => setHoveredIndex(null)}
            >
              <SiteLogo className="h-5 w-auto transition-transform duration-200 ease-out hover:scale-[1.03] sm:h-[22px]" />
            </Link>

            <div className="site-nav-items relative flex items-center gap-1 sm:gap-1.5">
              {navItems.map((item, index) => {
                const isHovered = hoveredIndex === index;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onMouseEnter={() => setHoveredIndex(index)}
                    onFocus={() => setHoveredIndex(index)}
                    onBlur={() => setHoveredIndex(null)}
                    className="relative isolate inline-flex h-8 items-center rounded-full px-3 text-sm font-medium text-secondary outline-none transition-[color,transform] duration-150 hover:text-foreground active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-accent sm:text-[14.5px]"
                  >
                    <AnimatePresence>
                      {isHovered && (
                        <motion.span
                          layoutId={
                            shouldReduceMotion
                              ? undefined
                              : "site-nav-hover-pill"
                          }
                          className="absolute inset-0 -z-10 rounded-full bg-white/[0.08]"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{
                            type: "spring",
                            duration: 0.22,
                            bounce: 0,
                          }}
                          aria-hidden="true"
                        />
                      )}
                    </AnimatePresence>
                    <span className="relative z-10">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </motion.nav>
        </Container>
      </header>
    </>
  );
}
