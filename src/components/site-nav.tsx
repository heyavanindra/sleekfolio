"use client";

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import { usePathname } from "next/navigation";
import { Link, useTransitionRouter } from "next-view-transitions";
import type { MouseEvent, SVGProps } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import Container from "@/component/container";
import { SiteLogo } from "@/components/site-logo";

const navItems = [
  // {
  //   label: "Work",
  //   href: "/#work",
  // },
  {
    label: "Writing",
    href: "/blog",
  },
  {
    label: "Archive",
    href: "/archive",
  },
  {
    label: "Crafts",
    href: "/crafts",
  },
  {
    label: "Contact",
    href: "/contact",
  },
] as const;

const NAV_EASE = [0.23, 1, 0.32, 1] as const;
const OPACITY_EASE = [0.25, 0.1, 0.25, 1] as const;
const MENU_EXIT_MS = 220;
const SCROLL_ENTER_PX = 24;
const SCROLL_EXIT_PX = 12;

type ActiveHash = "" | "#work" | "#contact";

function isModifiedPrimaryClick(event: MouseEvent<HTMLAnchorElement>) {
  return (
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.button !== 0
  );
}

export function SiteNav() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeHash, setActiveHash] = useState<ActiveHash>("");
  const shouldReduceMotion = useReducedMotion();
  const pathname = usePathname();
  const router = useTransitionRouter();
  const { scrollY } = useScroll();
  const navRef = useRef<HTMLElement>(null);
  const toggleButtonRef = useRef<HTMLButtonElement>(null);
  const navTimerRef = useRef<number | null>(null);
  const scrollLockUntilRef = useRef<number>(0);

  const clearNavTimer = useCallback(() => {
    if (navTimerRef.current !== null) {
      window.clearTimeout(navTimerRef.current);
      navTimerRef.current = null;
    }
  }, []);

  const closeMenu = useCallback(() => {
    setIsMenuOpen(false);
  }, []);

  const toggleMenu = useCallback(() => {
    clearNavTimer();
    setIsMenuOpen((prev) => !prev);
  }, [clearNavTimer]);

  const computeHashFromScroll = useCallback(
    (currentScrollY: number): ActiveHash => {
      if (pathname !== "/") return "";

      const contactEl = document.getElementById("contact");
      const workEl = document.getElementById("work");

      if (
        window.innerHeight + currentScrollY >=
          document.documentElement.scrollHeight - 40 ||
        (contactEl &&
          contactEl.getBoundingClientRect().top <= window.innerHeight * 0.45)
      ) {
        return "#contact";
      }

      if (workEl && workEl.getBoundingClientRect().top <= 160) {
        return "#work";
      }

      return "";
    },
    [pathname],
  );

  const isItemActive = useCallback(
    (href: string) => {
      if (href.startsWith("/#")) {
        return pathname === "/" && activeHash === href.slice(1);
      }
      if (href === "/") {
        return pathname === "/";
      }
      return pathname === href || pathname.startsWith(`${href}/`);
    },
    [activeHash, pathname],
  );

  const scrollToSamePageTarget = useCallback(
    (href: string) => {
      if (href.startsWith("/#")) {
        const target = document.getElementById(href.slice(2));
        if (!target) return false;
        scrollLockUntilRef.current = performance.now() + 650;
        setActiveHash(href.slice(1) as ActiveHash);
        target.scrollIntoView({
          behavior: shouldReduceMotion ? "auto" : "smooth",
        });
        window.history.replaceState(null, "", href);
        return true;
      }

      if (href === "/") {
        scrollLockUntilRef.current = performance.now() + 650;
        setActiveHash("");
        window.scrollTo({
          top: 0,
          behavior: shouldReduceMotion ? "auto" : "smooth",
        });
        window.history.replaceState(null, "", "/");
        return true;
      }

      return false;
    },
    [shouldReduceMotion],
  );

  const handleDesktopLinkClick = useCallback(
    (event: MouseEvent<HTMLAnchorElement>, href: string) => {
      if (isModifiedPrimaryClick(event)) return;
      if (pathname === "/" && href.startsWith("/#")) {
        if (scrollToSamePageTarget(href)) {
          event.preventDefault();
        }
      }
    },
    [pathname, scrollToSamePageTarget],
  );

  const handleMobileLinkClick = useCallback(
    (event: MouseEvent<HTMLAnchorElement>, href: string) => {
      if (isModifiedPrimaryClick(event)) {
        return;
      }

      event.preventDefault();
      clearNavTimer();
      setIsMenuOpen(false);

      if (pathname === "/" && scrollToSamePageTarget(href)) {
        return;
      }

      if (shouldReduceMotion) {
        router.push(href);
        return;
      }

      navTimerRef.current = window.setTimeout(() => {
        navTimerRef.current = null;
        router.push(href);
      }, MENU_EXIT_MS);
    },
    [
      clearNavTimer,
      pathname,
      router,
      scrollToSamePageTarget,
      shouldReduceMotion,
    ],
  );

  useEffect(() => {
    return clearNavTimer;
  }, [clearNavTimer]);

  useEffect(() => {
    setIsScrolled(scrollY.get() > SCROLL_ENTER_PX);
  }, [scrollY]);

  useEffect(() => {
    if (pathname !== "/") {
      setActiveHash("");
      return;
    }

    const syncHash = () => {
      const hash = window.location.hash;
      if (hash === "#work" || hash === "#contact") {
        setActiveHash(hash);
      } else {
        setActiveHash(computeHashFromScroll(scrollY.get()));
      }
    };

    syncHash();

    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash === "#work" || hash === "#contact" || hash === "") {
        setActiveHash(hash);
      } else {
        setActiveHash(computeHashFromScroll(scrollY.get()));
      }
    };

    window.addEventListener("hashchange", handleHashChange);
    return () => {
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, [computeHashFromScroll, pathname, scrollY]);

  useMotionValueEvent(scrollY, "change", (latest) => {
    setIsScrolled((prev) => {
      if (!prev && latest > SCROLL_ENTER_PX) return true;
      if (prev && latest < SCROLL_EXIT_PX) return false;
      return prev;
    });

    if (pathname === "/" && performance.now() >= scrollLockUntilRef.current) {
      setActiveHash(computeHashFromScroll(latest));
    }
  });

  useEffect(() => {
    if (!isMenuOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        closeMenu();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMenu();
        toggleButtonRef.current?.focus();
      }
    };

    const mediaQuery = window.matchMedia("(min-width: 640px)");
    const handleBreakpointChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        closeMenu();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    mediaQuery.addEventListener("change", handleBreakpointChange);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      mediaQuery.removeEventListener("change", handleBreakpointChange);
    };
  }, [closeMenu, isMenuOpen]);

  const navTransition = shouldReduceMotion
    ? { duration: 0.15, ease: "easeOut" as const }
    : { duration: 0.28, ease: NAV_EASE };

  return (
    <>
      <div className="h-5 md:h-9" aria-hidden="true" />
      <header className="pointer-events-none sticky top-3 z-40 w-full sm:top-4">
        <Container>
          <motion.nav
            ref={navRef}
            initial={false}
            animate={{
              maxWidth: isScrolled && !shouldReduceMotion ? "35rem" : "42rem",
            }}
            transition={navTransition}
            className="pointer-events-auto relative mx-auto flex h-12 w-full items-center justify-between rounded-full border border-white/[0.09] bg-[#141312] pr-1.5 pl-[18px] shadow-[0_12px_32px_-8px_rgba(0,0,0,0.65),0_4px_12px_-2px_rgba(0,0,0,0.45),inset_0_1px_0_0_rgba(255,255,255,0.07)] sm:pr-2"
            onMouseLeave={() => setHoveredIndex(null)}
          >
            <Link
              href="/"
              aria-label="Avanindra Tiwari home"
              className="site-brand-mark shrink-0"
              onMouseEnter={() => setHoveredIndex(null)}
              onClick={(event) => {
                if (isMenuOpen) {
                  handleMobileLinkClick(event, "/");
                } else if (pathname === "/" && !isModifiedPrimaryClick(event)) {
                  event.preventDefault();
                  scrollToSamePageTarget("/");
                }
              }}
            >
              <SiteLogo className="h-5 w-auto transition-transform duration-200 ease-out hover:scale-[1.03] sm:h-[22px]" />
            </Link>

            {/* Desktop navigation links */}
            <div className="site-nav-items relative hidden items-center gap-1 sm:flex sm:gap-1.5">
              {navItems.map((item, index) => {
                const isActive = isItemActive(item.href);
                const isHovered = hoveredIndex === index;
                const ariaCurrent = isActive
                  ? item.href.startsWith("/#")
                    ? "location"
                    : "page"
                  : undefined;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={ariaCurrent}
                    onClick={(event) =>
                      handleDesktopLinkClick(event, item.href)
                    }
                    onMouseEnter={() => setHoveredIndex(index)}
                    onFocus={() => setHoveredIndex(index)}
                    onBlur={() => setHoveredIndex(null)}
                    className={`relative isolate inline-flex h-8 items-center rounded-full px-3 text-sm font-medium outline-none transition-[color,transform] duration-150 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-accent sm:text-[14.5px] ${
                      isActive
                        ? "text-foreground"
                        : "text-secondary hover:text-foreground"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={
                          shouldReduceMotion
                            ? undefined
                            : "site-nav-active-pill"
                        }
                        className="absolute inset-0 -z-10 rounded-full bg-white/[0.11] ring-1 ring-inset ring-white/[0.08]"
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
                              : "site-nav-hover-pill"
                          }
                          className="absolute inset-0 -z-10 rounded-full bg-white/[0.06]"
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

            {/* Mobile menu toggle with transitions.dev Icon Swap */}
            <button
              ref={toggleButtonRef}
              type="button"
              onClick={toggleMenu}
              onPointerDown={(event) => event.stopPropagation()}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-site-nav-menu"
              aria-label={
                isMenuOpen ? "Close navigation menu" : "Open navigation menu"
              }
              className="relative inline-flex size-9 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.05] text-foreground select-none outline-none transition-[background-color,border-color,transform] duration-150 before:absolute before:-inset-1.5 before:content-[''] hover:bg-white/[0.09] focus-visible:ring-2 focus-visible:ring-accent sm:hidden"
            >
              <span
                className="t-icon-swap pointer-events-none size-4"
                data-state={isMenuOpen ? "b" : "a"}
              >
                <span className="t-icon" data-icon="a">
                  <HamburgerIcon className="size-full" />
                </span>
                <span className="t-icon" data-icon="b">
                  <CloseIcon className="size-full" />
                </span>
              </span>
            </button>

            {/* Mobile dropdown menu */}
            <AnimatePresence>
              {isMenuOpen && (
                <motion.div
                  id="mobile-site-nav-menu"
                  initial={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.95, y: -6 }
                  }
                  animate={{
                    opacity: 1,
                    scale: 1,
                    y: 0,
                    transition: shouldReduceMotion
                      ? { duration: 0.12, ease: "easeOut" }
                      : {
                          duration: 0.24,
                          ease: NAV_EASE,
                          opacity: { duration: 0.18, ease: OPACITY_EASE },
                        },
                  }}
                  exit={
                    shouldReduceMotion
                      ? {
                          opacity: 0,
                          transition: { duration: 0.12, ease: "easeOut" },
                        }
                      : {
                          opacity: 0,
                          scale: 0.95,
                          y: -6,
                          transition: {
                            duration: MENU_EXIT_MS / 1000,
                            ease: NAV_EASE,
                            opacity: { duration: 0.2, ease: OPACITY_EASE },
                          },
                        }
                  }
                  className="absolute top-[calc(100%+8px)] right-0 left-0 z-50 origin-top-right rounded-2xl border border-white/[0.09] bg-[#141312] p-1.5 shadow-[0_16px_40px_-8px_rgba(0,0,0,0.75),0_4px_12px_-2px_rgba(0,0,0,0.5),inset_0_1px_0_0_rgba(255,255,255,0.07)] sm:hidden"
                >
                  <div className="flex flex-col gap-0.5">
                    {navItems.map((item, index) => {
                      const isActive = isItemActive(item.href);
                      const ariaCurrent = isActive
                        ? item.href.startsWith("/#")
                          ? "location"
                          : "page"
                        : undefined;

                      return (
                        <motion.div
                          key={item.href}
                          initial={
                            shouldReduceMotion ? false : { opacity: 0, y: -4 }
                          }
                          animate={{
                            opacity: 1,
                            y: 0,
                            transition: shouldReduceMotion
                              ? { duration: 0 }
                              : {
                                  duration: 0.2,
                                  delay: 0.03 + index * 0.03,
                                  ease: NAV_EASE,
                                },
                          }}
                        >
                          <Link
                            href={item.href}
                            aria-current={ariaCurrent}
                            onClick={(event) =>
                              handleMobileLinkClick(event, item.href)
                            }
                            className={`flex h-11 touch-manipulation items-center justify-between rounded-xl px-3.5 text-[15px] font-medium select-none outline-none transition-[background-color,color,transform] duration-150 active:scale-[0.98] active:bg-white/[0.1] focus-visible:ring-2 focus-visible:ring-accent ${
                              isActive
                                ? "bg-white/[0.08] text-foreground"
                                : "text-secondary hover:bg-white/[0.07] hover:text-foreground"
                            }`}
                          >
                            <span>{item.label}</span>
                            {isActive && (
                              <span
                                className="size-1.5 rounded-full bg-foreground/80"
                                aria-hidden="true"
                              />
                            )}
                          </Link>
                        </motion.div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.nav>
        </Container>
      </header>
    </>
  );
}

function HamburgerIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 20 20" {...props}>
      <title>Open menu</title>
      <path
        d="M3.5 6.25h13M3.5 10h13M3.5 13.75h13"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.65"
      />
    </svg>
  );
}

function CloseIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 20 20" {...props}>
      <title>Close menu</title>
      <path
        d="M5.25 5.25l9.5 9.5M14.75 5.25l-9.5 9.5"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.65"
      />
    </svg>
  );
}
