import { LinkTooltipGroup } from "@/components/link-tooltip-group";
import { SocialIcons } from "@/components/social-icons";
import { SoundFeedback } from "@/components/sound-feedback";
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

export function SocialLinks({ links }: SocialLinksProps) {
  return (
    <LinkTooltipGroup
      className="flex w-fit max-w-full flex-wrap items-center gap-2.5 text-secondary"
      label="Social links"
    >
      {links.map(({ icon, label, href }) => {
        const Icon = SocialIcons[icon];

        return (
          <SoundFeedback key={label}>
            <a
              href={href}
              aria-label={label}
              data-tooltip={label}
              className={socialLinkClass}
              target={href.startsWith("http") ? "_blank" : undefined}
              rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
            >
              <Icon
                aria-hidden="true"
                focusable="false"
                className={icon === "linkedin" ? "size-4" : "size-4.5"}
              />
            </a>
          </SoundFeedback>
        );
      })}
    </LinkTooltipGroup>
  );
}
