"use client";

import { useLiquidGlass } from "@vepando/liquid-glass-react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { Link, useTransitionRouter } from "next-view-transitions";
import type { MouseEvent, ReactNode, SVGProps } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import Container from "@/component/container";
import { SantaHat } from "@/components/santa-hat";
import { SiteLogo } from "@/components/site-logo";
import { isWinterSeasonActive } from "@/config/seasonal";
import { Frost } from "./frost";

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
    label: "Contact",
    href: "/contact",
  },
] as const;

const NAV_EASE = [0.23, 1, 0.32, 1] as const;
const OPACITY_EASE = [0.25, 0.1, 0.25, 1] as const;
const MENU_EXIT_MS = 220;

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
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeHash, setActiveHash] = useState<ActiveHash>("");
  const [isLowEnd, setIsLowEnd] = useState(false);
  const winterActive = isWinterSeasonActive();
  const shouldReduceMotion = useReducedMotion();
  const pathname = usePathname();
  const router = useTransitionRouter();
  const { scrollY } = useScroll();
  const navContainerRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const toggleButtonRef = useRef<HTMLButtonElement>(null);
  const navTimerRef = useRef<number | null>(null);
  const scrollLockUntilRef = useRef<number>(0);
  const lastScrollCheckRef = useRef<number>(0);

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
    tint: "rgba(24, 23, 22, 0.32)",
    blur: 3.5,
    specular: 0.15,
    dispersion: 0,
  });

  const setNavElement = useCallback(
    (element: HTMLElement | null) => {
      navRef.current = element;
      glass.ref(element);
    },
    [glass.ref],
  );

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
    closeMenu();
    clearNavTimer();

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
  }, [clearNavTimer, closeMenu, computeHashFromScroll, pathname, scrollY]);

  useMotionValueEvent(scrollY, "change", (latest) => {
    const now = performance.now();
    if (
      pathname === "/" &&
      now >= scrollLockUntilRef.current &&
      now - lastScrollCheckRef.current >= 80
    ) {
      lastScrollCheckRef.current = now;
      setActiveHash(computeHashFromScroll(latest));
    }
  });

  useEffect(() => {
    if (!isMenuOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        navContainerRef.current &&
        !navContainerRef.current.contains(event.target as Node)
      ) {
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

  return (
    <>
      <div className="h-6" aria-hidden="true" />
      <header className="pointer-events-none sticky top-6 z-40 w-full pb-2 md:pb-3">
        <Container>
          <div
            ref={navContainerRef}
            className="pointer-events-auto relative mx-auto w-full max-w-[42rem]"
          >
            <nav
              ref={setNavElement}
              {...glass.rootProps}
              data-theme="dark"
              className={`${glass.rootProps.className} relative h-12 w-full rounded-full ${
                winterActive
                  ? isLowEnd
                    ? "bg-[#141312]/80 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] backdrop-blur-md"
                    : "shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]"
                  : "bg-[#141312] shadow-[0px_2px_3px_-1px_#ffffff1a,0px_1px_0px_0px_#ffffff05,0px_0px_0px_1px_#ffffff14]"
              }`}
            >
              {glass.wrap(
                <div className="relative flex h-full w-full items-center justify-between pr-1.5 pl-[18px] sm:pr-2">
                  {winterActive && (
                    <SantaHat className="pointer-events-none absolute -top-[14.5px] -left-[10.6px] z-20 w-[34px] -rotate-[30deg] drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)] select-none" />
                  )}
                  <Link
                    href="/"
                    aria-label="Avanindra Tiwari home"
                    className="site-brand-mark z-10 shrink-0"
                    onClick={(event) => {
                      if (isMenuOpen) {
                        handleMobileLinkClick(event, "/");
                      } else if (
                        pathname === "/" &&
                        !isModifiedPrimaryClick(event)
                      ) {
                        event.preventDefault();
                        scrollToSamePageTarget("/");
                      }
                    }}
                  >
                    <SiteLogo className="h-5 w-auto sm:h-[22px]" />
                  </Link>

                  {/* Desktop navigation links */}
                  <div className="site-nav-items relative z-10 hidden items-center gap-1 sm:flex sm:gap-1.5">
                    {navItems.map((item, index) => {
                      const isActive = isItemActive(item.href);
                      const isHovered = hoveredIndex === index;
                      const ariaCurrent = isActive
                        ? item.href.startsWith("/#")
                          ? "location"
                          : "page"
                        : undefined;

                      return (
                        <NextLink
                          key={item.href}
                          href={item.href}
                          aria-current={ariaCurrent}
                          onClick={(event) =>
                            handleDesktopLinkClick(event, item.href)
                          }
                          onPointerEnter={(event) => {
                            if (event.pointerType === "mouse")
                              setHoveredIndex(index);
                          }}
                          onPointerLeave={() => setHoveredIndex(null)}
                          className={`focus-visible:ring-accent relative isolate inline-flex h-8 items-center rounded-full px-3 text-sm font-medium transition-colors duration-150 outline-none focus-visible:ring-2 sm:text-[14.5px] ${
                            isActive
                              ? "text-foreground"
                              : "text-secondary hover:text-foreground"
                          }`}
                        >
                          <AnimatePresence>
                            {isHovered && (
                              <motion.span
                                layoutId={
                                  shouldReduceMotion
                                    ? undefined
                                    : "site-nav-hover-pill"
                                }
                                className="pointer-events-none absolute inset-0 -z-10 rounded-full bg-white/[0.06]"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={
                                  shouldReduceMotion
                                    ? { duration: 0 }
                                    : {
                                        type: "spring",
                                        duration: 0.22,
                                        bounce: 0,
                                      }
                                }
                                aria-hidden="true"
                              />
                            )}
                          </AnimatePresence>
                          <span className="relative z-10">{item.label}</span>
                        </NextLink>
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
                      isMenuOpen
                        ? "Close navigation menu"
                        : "Open navigation menu"
                    }
                    className="text-foreground focus-visible:ring-accent relative z-10 inline-flex size-9 cursor-pointer touch-manipulation items-center justify-center rounded-full bg-white/[0.05] shadow-[inset_0_1px_0_rgba(255,255,255,0.1),inset_0_-1px_0_rgba(0,0,0,0.25)] transition-[background-color,transform] duration-150 outline-none select-none before:absolute before:-inset-1.5 before:content-[''] hover:bg-white/[0.09] focus-visible:ring-2 sm:hidden"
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
                </div>,
              )}
              {winterActive && <Frost />}
            </nav>

            {/* Mobile dropdown menu — rendered as a sibling of <nav> so Liquid Glass can refract the page behind it */}
            <AnimatePresence>
              {isMenuOpen &&
                (winterActive ? (
                  <MobileGlassDropdown
                    key="mobile-nav-glass"
                    isLowEnd={isLowEnd}
                    shouldReduceMotion={shouldReduceMotion}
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
                              className={`focus-visible:ring-accent flex h-11 touch-manipulation items-center rounded-xl px-3.5 text-[15px] font-medium transition-[background-color,color,transform] duration-150 outline-none select-none hover:bg-white/[0.07] focus-visible:ring-2 active:scale-[0.98] active:bg-white/[0.1] ${
                                isActive
                                  ? "text-foreground"
                                  : "text-secondary hover:text-foreground"
                              }`}
                            >
                              <span>{item.label}</span>
                            </Link>
                          </motion.div>
                        );
                      })}
                    </div>
                  </MobileGlassDropdown>
                ) : (
                  <motion.div
                    key="mobile-nav-solid"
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
                    className="absolute top-[calc(100%+8px)] right-0 left-0 z-50 origin-top-right rounded-2xl bg-[#141312] p-1.5 shadow-[0_16px_40px_-8px_rgba(0,0,0,0.75),0_4px_12px_-2px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.12),inset_0_-1px_0_rgba(0,0,0,0.4)] sm:hidden"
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
                              className={`focus-visible:ring-accent flex h-11 touch-manipulation items-center rounded-xl px-3.5 text-[15px] font-medium transition-[background-color,color,transform] duration-150 outline-none select-none hover:bg-white/[0.07] focus-visible:ring-2 active:scale-[0.98] active:bg-white/[0.1] ${
                                isActive
                                  ? "text-foreground"
                                  : "text-secondary hover:text-foreground"
                              }`}
                            >
                              <span>{item.label}</span>
                            </Link>
                          </motion.div>
                        );
                      })}
                    </div>
                  </motion.div>
                ))}
            </AnimatePresence>
          </div>
        </Container>
      </header>
    </>
  );
}

function MobileGlassDropdown({
  isLowEnd,
  shouldReduceMotion,
  children,
}: {
  isLowEnd: boolean;
  shouldReduceMotion: boolean | null;
  children: ReactNode;
}) {
  const glass = useLiquidGlass({
    variant: isLowEnd ? "identity" : "clear",
    radius: 16,
    blur: 8,
    tint: "rgba(20, 19, 18, 0.56)",
    specular: 0.14,
    dispersion: 0,
  });

  return (
    <motion.div
      ref={glass.ref}
      id="mobile-site-nav-menu"
      data-theme="dark"
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
      animate={{
        opacity: 1,
        y: 0,
        transition: shouldReduceMotion
          ? { duration: 0.12, ease: "easeOut" }
          : {
              duration: 0.22,
              ease: NAV_EASE,
              opacity: { duration: 0.16, ease: OPACITY_EASE },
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
              y: -6,
              transition: {
                duration: MENU_EXIT_MS / 1000,
                ease: NAV_EASE,
                opacity: { duration: 0.18, ease: OPACITY_EASE },
              },
            }
      }
      style={glass.rootProps.style}
      className={`${glass.rootProps.className} absolute top-[calc(100%+8px)] right-0 left-0 z-50 rounded-2xl p-1.5 shadow-[0_16px_40px_-8px_rgba(0,0,0,0.75),0_4px_12px_-2px_rgba(0,0,0,0.5),inset_0_0_0_1px_rgba(255,255,255,0.09)] transition-none will-change-[transform,opacity] sm:hidden ${
        isLowEnd ? "bg-[#141312]/90 backdrop-blur-md" : ""
      }`}
    >
      {glass.wrap(children)}
    </motion.div>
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
