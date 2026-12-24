"use client";

import { useLiquidGlass } from "@vepando/liquid-glass-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { CompanyLogos } from "@/components/company-logos";
import { ProjectTechAvatarGroup } from "@/components/project-tech-avatar-group";
import { experienceConfig, isWinterSeasonActive } from "@/config";
import { playClickSound } from "@/lib/sound";

export default function Experience() {
  const [hoveredRole, setHoveredRole] = useState<string | null>(null);
  const [expandedCompany, setExpandedCompany] = useState<string | null>(
    experienceConfig.items[0]?.company ?? null,
  );

  return (
    <section id="experience" className="mt-20 scroll-mt-20 md:mt-24">
      {/* Section Header */}
      <div className="mb-8 flex min-w-0 items-center gap-4">
        <h2 className="type-section-label shrink-0">
          {experienceConfig.section.label}
        </h2>
        <div className="h-px flex-1 bg-border" />
      </div>

      {/* Experience Entries */}
      <div className="divide-y divide-border/40">
        {experienceConfig.items.map((experience) => {
          const isOpen = expandedCompany === experience.company;
          const isRoleHovered = hoveredRole === experience.company;
          const { period, duration } = formatPeriodAndDuration(
            experience.startDate,
            experience.endDate,
          );
          const LogoComponent =
            "logoId" in experience && experience.logoId
              ? CompanyLogos[experience.logoId as keyof typeof CompanyLogos]
              : null;

          return (
            <article
              key={experience.company}
              className="py-8 first:pt-0 last:pb-2 md:py-10"
            >
              {/* Company & Location Header */}
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  {LogoComponent && (
                    <div className="flex size-5 shrink-0 items-center justify-center text-foreground sm:size-5.5">
                      <LogoComponent className="size-4.5 sm:size-5 object-contain" />
                    </div>
                  )}
                  <h3 className="font-semibold text-foreground text-base tracking-tight sm:text-lg">
                    {experience.company}
                  </h3>
                </div>

                {experience.location && (
                  <span className="text-xs font-normal text-foreground sm:text-sm">
                    {experience.location.replace(/\s*\([^)]*\)/g, "").trim()}
                  </span>
                )}
              </div>

              {/* Role Details */}
              <div className="mt-3">
                {/* Role Designation with Blog-style Hover Backdrop */}
                <button
                  type="button"
                  onClick={() => {
                    playClickSound();
                    setExpandedCompany((prev) =>
                      prev === experience.company ? null : experience.company,
                    );
                  }}
                  onMouseEnter={() => setHoveredRole(experience.company)}
                  onMouseLeave={() => setHoveredRole(null)}
                  className="experience-toggle relative isolate -mx-3 flex w-[calc(100%+1.5rem)] cursor-pointer flex-col gap-1 rounded-xl px-3 py-2 text-left outline-hidden focus-visible:bg-white/10"
                  aria-expanded={isOpen}
                >
                  {/* Animated Hover Pill Backdrop (no layout animation) */}
                  <AnimatePresence>
                    {isRoleHovered && (
                      <motion.span
                        className="absolute inset-0 -z-1 rounded-xl bg-white/5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),inset_0_-1px_0_rgba(0,0,0,0.18)]"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{
                          duration: 0.15,
                          ease: "easeOut",
                        }}
                        aria-hidden="true"
                      />
                    )}
                  </AnimatePresence>

                  <span className="flex w-full items-center justify-between gap-3">
                    <span className="font-semibold text-foreground text-sm tracking-tight sm:text-base">
                      {experience.role}
                    </span>
                    <ExperienceChevron />
                  </span>

                  <span className="flex items-center gap-2 text-xs text-muted-foreground sm:text-[13px]">
                    <span>{experience.employmentType || "Full-time"}</span>
                    <span aria-hidden="true" className="text-border">
                      |
                    </span>
                    <span>{period}</span>
                    <span aria-hidden="true" className="text-border">
                      |
                    </span>
                    <span>{duration}</span>
                  </span>
                </button>

                {/* Accordion Expandable Content (Bullet pointers) */}
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      key="content"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <ul className="mt-3.5 list-disc space-y-2.5 pl-4 sm:pl-5 text-sm leading-relaxed text-secondary marker:text-neutral-400 sm:text-[14.5px]">
                        {experience.highlights.map((highlight) => (
                          <li key={highlight.text} className="pl-1">
                            {highlight.emphasize
                              ? renderHighlightedText(
                                  highlight.text,
                                  highlight.emphasize,
                                )
                              : highlight.text}
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Tech Stack Icons */}
                {experience.stack && experience.stack.length > 0 && (
                  <div className="mt-4 flex items-center">
                    <ProjectTechAvatarGroup
                      label={`${experience.company} tech stack`}
                      stack={experience.stack}
                      className="mt-0"
                    />
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function ExperienceChevron() {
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
    blur: 4,
    tint: "rgba(27, 26, 24, 0.45)",
    specular: 0.18,
    dispersion: 0,
  });

  const chevron = (
    <svg
      aria-hidden="true"
      className="experience-keycap-chevron size-3.5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );

  if (winterActive) {
    return (
      <span
        ref={useGlass ? glass.ref : undefined}
        data-theme="dark"
        style={useGlass ? glass.rootProps.style : undefined}
        aria-hidden="true"
        className={`inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-secondary shadow-[0_4px_16px_-4px_rgba(0,0,0,0.75),inset_0_0_0_1px_rgba(255,255,255,0.09)] transition-colors duration-150 ${
          useGlass
            ? glass.rootProps.className
            : "bg-[#1b1a18]/85 backdrop-blur-md"
        }`}
      >
        {useGlass
          ? glass.wrap(
              <span className="flex h-full w-full items-center justify-center">
                {chevron}
              </span>,
            )
          : chevron}
      </span>
    );
  }

  return (
    <span className="experience-keycap" aria-hidden="true">
      <span className="experience-keycap-base corner-squircle" />
      <span className="experience-keycap-cap corner-squircle">{chevron}</span>
    </span>
  );
}

function renderHighlightedText(text: string, highlight: string) {
  const [before, after] = text.split(highlight);

  return (
    <>
      {before}
      <span className="font-medium text-foreground">{highlight}</span>
      {after}
    </>
  );
}

function formatPeriodAndDuration(startDate: string, endDate: string | null) {
  const start = new Date(startDate);
  const end = endDate ? new Date(endDate) : new Date();

  const startFormatted = `${String(start.getUTCMonth() + 1).padStart(2, "0")}.${start.getUTCFullYear()}`;
  const endFormatted = endDate
    ? `${String(end.getUTCMonth() + 1).padStart(2, "0")}.${end.getUTCFullYear()}`
    : "Present";

  const startYear = start.getUTCFullYear();
  const startMonth = start.getUTCMonth();
  const endYear = end.getUTCFullYear();
  const endMonth = end.getUTCMonth();

  const totalMonths = Math.max(
    1,
    (endYear - startYear) * 12 + (endMonth - startMonth) + 1,
  );

  let duration = "";
  if (totalMonths >= 12) {
    const years = Math.floor(totalMonths / 12);
    const months = totalMonths % 12;
    duration = months > 0 ? `${years}y ${months}m` : `${years}y`;
  } else {
    duration = `${totalMonths}m`;
  }

  return {
    period: `${startFormatted} — ${endFormatted}`,
    duration,
  };
}
