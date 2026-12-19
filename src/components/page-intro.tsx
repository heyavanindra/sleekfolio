import { Undo03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link } from "next-view-transitions";
import type { ReactNode } from "react";
import { TextReveal } from "@/components/text-reveal";

type PageIntroProps = {
  title: string;
  children: ReactNode;
};

export function PageIntro({ title, children }: PageIntroProps) {
  return (
    <div className="pt-10 sm:pt-14 [@media(max-height:30rem)]:pt-4">
      <div className="mb-8">
        <Link
          href="/"
          className="group inline-flex items-center gap-2 text-xs font-medium text-secondary transition-colors hover:text-foreground sm:text-sm"
        >
          <HugeiconsIcon
            icon={Undo03Icon}
            size={15}
            strokeWidth={1.8}
            className="transition-transform group-hover:-translate-x-0.5"
          />
          <span>Back</span>
        </Link>
      </div>

      <TextReveal as="header">
        <h1 className="t-stagger-line t-stagger-line--1 font-sans text-3xl font-medium tracking-tight text-foreground text-pretty sm:text-4xl md:text-5xl">
          {title}
        </h1>
        {children}
      </TextReveal>
    </div>
  );
}
