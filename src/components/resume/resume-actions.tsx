"use client";

import { Download04Icon, PrinterIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

interface ResumeActionsProps {
  pdfHref: string;
  downloadFilename: string;
}

export function ResumeActions({
  pdfHref,
  downloadFilename,
}: ResumeActionsProps) {
  return (
    <section
      aria-label="Resume actions"
      className="resume-print-hide mx-auto flex w-full max-w-[794px] flex-wrap items-center justify-between gap-3 px-2 pt-7 pb-4 sm:px-0 md:pt-10 md:pb-5"
    >
      <p className="text-[21px] leading-tight font-medium tracking-[-0.02em] text-[#EDEDEF] sm:text-[23px]">
        Resume
      </p>

      <div className="flex items-center gap-2">
        <a
          href={pdfHref}
          download={downloadFilename}
          aria-label="Download original resume as PDF"
          className="inline-flex h-8.5 items-center justify-center gap-1.5 rounded-[9px] bg-[#E8E8EA] px-3 text-[13px] font-medium text-[#09090A] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] select-none corner-squircle hover:bg-[#F5F5F7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.98] motion-reduce:transform-none motion-reduce:active:scale-100 sm:px-3.5"
        >
          <HugeiconsIcon
            icon={Download04Icon}
            size={14}
            strokeWidth={1.9}
            aria-hidden="true"
          />
          <span>Download PDF</span>
        </a>

        <button
          type="button"
          onClick={() => window.print()}
          aria-label="Print resume"
          className="inline-flex h-8.5 cursor-pointer items-center justify-center gap-1.5 rounded-[9px] border border-[#1E1F22] bg-[#0F0F10] px-2.5 text-[13px] font-medium text-[#A1A1A9] transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] select-none corner-squircle hover:border-[#2B2C30] hover:bg-[#141416] hover:text-[#EDEDEF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.98] motion-reduce:transform-none motion-reduce:active:scale-100 sm:px-3"
        >
          <HugeiconsIcon
            icon={PrinterIcon}
            size={14}
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <span>Print</span>
        </button>
      </div>
    </section>
  );
}
