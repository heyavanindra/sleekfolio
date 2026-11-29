import { Undo03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link } from "next-view-transitions";
import { GetInTouchCopy } from "@/components/contact/get-in-touch-copy";
import { TextReveal } from "@/components/text-reveal";

export function ContactComingSoon() {
  return (
    <div className="flex flex-col items-start">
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

      <TextReveal className="flex flex-col items-start">
        <h1 className="t-stagger-line t-stagger-line--1 font-sans text-xl font-medium tracking-tight sm:text-3xl">
          Get in touch
        </h1>

        <GetInTouchCopy className="t-stagger-line t-stagger-line--2 mt-5" />
      </TextReveal>
    </div>
  );
}
