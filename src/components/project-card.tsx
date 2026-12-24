import { LinkSquare02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import { LinkTooltipGroup } from "@/components/link-tooltip-group";
import { ProjectCardActionLink } from "@/components/project-card-action-link";
import { ProjectTechAvatarGroup } from "@/components/project-tech-avatar-group";
import { SocialIcons } from "@/components/social-icons";
import type { ProjectItem } from "@/config";

type ProjectCardProps = {
  project: ProjectItem;
};

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <article className="group flex h-full flex-col rounded-2xl bg-[#141312] text-foreground shadow-[0_12px_32px_-12px_rgba(0,0,0,0.6),inset_0_1px_0_0_rgba(255,255,255,0.05)] ring-1 ring-white/[0.09] transition-[box-shadow,ring-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:ring-white/[0.18]">
      {/* Concentric visual preview frame */}
      <div className="p-1 pb-0">
        <a
          href={project.live}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${project.title} live preview`}
          className="relative block aspect-video overflow-hidden rounded-xl bg-white/[0.03] outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <Image
            src={project.image}
            alt={`${project.title} screenshot`}
            fill
            sizes="(max-width: 640px) 100vw, 336px"
            className="object-cover object-top transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
          <div
            className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-white/15"
            aria-hidden="true"
          />
        </a>
      </div>

      {/* Editorial body */}
      <div className="flex flex-1 flex-col gap-1.5 px-4 py-4">
        <h3 className="text-lg/tight font-medium tracking-[-0.01em] text-foreground text-balance">
          <a
            href={project.live}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-sm outline-none transition-colors duration-150 hover:text-white focus-visible:ring-2 focus-visible:ring-accent"
          >
            {project.title}
          </a>
        </h3>

        <p className="line-clamp-2 text-[13.5px] leading-relaxed text-secondary text-pretty">
          {project.description}
        </p>
      </div>

      {/* Structured footer rail */}
      <div className="flex items-center justify-between gap-3 border-t border-white/[0.06] px-4 py-3">
        <ProjectTechAvatarGroup
          label={`${project.title} tech stack`}
          stack={project.stack}
          className="mt-0 pl-0 [&>li+li]:-ml-2.5"
        />

        <LinkTooltipGroup
          label={`${project.title} links`}
          className="flex shrink-0 items-center gap-1.5"
        >
          <ProjectCardActionLink
            href={project.live}
            ariaLabel={`Visit ${project.title} live`}
            tooltip="Live Demo"
            hoverTextClassName="hover:text-accent focus-visible:text-accent"
          >
            <HugeiconsIcon
              icon={LinkSquare02Icon}
              size={14}
              strokeWidth={1.8}
            />
          </ProjectCardActionLink>
          <ProjectCardActionLink
            href={project.github}
            ariaLabel={`View ${project.title} source on GitHub`}
            tooltip="GitHub Repository"
            hoverTextClassName="hover:text-foreground"
          >
            <SocialIcons.github className="size-3.5" />
          </ProjectCardActionLink>
        </LinkTooltipGroup>
      </div>
    </article>
  );
}
