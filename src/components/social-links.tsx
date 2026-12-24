"use client";

import { useLiquidGlass } from "@vepando/liquid-glass-react";
import { useEffect, useState } from "react";
import { LinkTooltipGroup } from "@/components/link-tooltip-group";
import { SocialIcons } from "@/components/social-icons";
import { SoundFeedback } from "@/components/sound-feedback";
import { isWinterSeasonActive } from "@/config/seasonal";
import { cn } from "@/utils/cn";

type SocialIconKey = keyof typeof SocialIcons;

type SocialLink = {
  icon: SocialIconKey;
  label: string;
  href: string;
};

type SocialLinksProps = {
  links: readonly SocialLink[];
};

const finePointerHover =
  "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#242320] [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground";

const socialLinkClass = cn(
  "inline-flex size-9 items-center justify-center rounded-lg bg-[#1b1a18] text-secondary shadow-[0_1px_4px_rgba(0,0,0,0.9),0_8px_20px_-4px_rgba(0,0,0,0.9)]",
  finePointerHover,
  "motion-safe:active:scale-95",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
);

const glassSocialLinkClass = cn(
  "inline-flex size-9 items-center justify-center rounded-lg text-secondary shadow-[0_4px_16px_-4px_rgba(0,0,0,0.75),inset_0_0_0_1px_rgba(255,255,255,0.09)] transition-colors duration-150",
  "[@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
);

function GlassSocialLink({
  icon,
  label,
  href,
  isLowEnd,
}: SocialLink & { isLowEnd: boolean }) {
  const Icon = SocialIcons[icon];
  const isExternal = href.startsWith("http");

  const glass = useLiquidGlass({
    variant: isLowEnd ? "identity" : "clear",
    radius: 8,
    blur: 4,
    tint: "rgba(27, 26, 24, 0.45)",
    specular: 0.18,
    dispersion: 0,
    interactive: true,
  });

  return (
    <a
      ref={glass.ref}
      {...glass.rootProps}
      data-theme="dark"
      href={href}
      aria-label={label}
      data-tooltip={label}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      className={cn(
        glass.rootProps.className,
        glassSocialLinkClass,
        isLowEnd && "bg-[#1b1a18]/85 backdrop-blur-md",
      )}
    >
      {glass.wrap(
        <span className="flex h-full w-full items-center justify-center">
          <Icon
            aria-hidden="true"
            focusable="false"
            className={icon === "linkedin" ? "size-4" : "size-4.5"}
          />
        </span>,
      )}
    </a>
  );
}

export function SocialLinks({ links }: SocialLinksProps) {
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

  return (
    <LinkTooltipGroup
      className="flex w-fit max-w-full flex-wrap items-center gap-2.5 text-secondary"
      label="Social links"
    >
      {links.map(({ icon, label, href }) => {
        const Icon = SocialIcons[icon];
        const isExternal = href.startsWith("http");

        return (
          <SoundFeedback key={label}>
            {winterActive ? (
              <GlassSocialLink
                icon={icon}
                label={label}
                href={href}
                isLowEnd={isLowEnd}
              />
            ) : (
              <a
                href={href}
                aria-label={label}
                data-tooltip={label}
                className={socialLinkClass}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
              >
                <Icon
                  aria-hidden="true"
                  focusable="false"
                  className={icon === "linkedin" ? "size-4" : "size-4.5"}
                />
              </a>
            )}
          </SoundFeedback>
        );
      })}
    </LinkTooltipGroup>
  );
}
