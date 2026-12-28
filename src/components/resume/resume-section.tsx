import type { ReactNode } from "react";

interface ResumeSectionProps {
  id: string;
  title: string;
  children: ReactNode;
}

export function ResumeSection({ id, title, children }: ResumeSectionProps) {
  return (
    <section
      aria-labelledby={id}
      className="resume-section mt-[24px] first-of-type:mt-[8px] md:mt-[20px] md:first-of-type:mt-[6px]"
    >
      <h2
        id={id}
        className="resume-section-heading border-b border-[#1E1F22] pb-[5px] text-[12px] leading-[1.3] font-semibold tracking-[0.08em] text-[#EDEDEF] uppercase md:pb-[4px] md:text-[11.5px]"
      >
        {title}
      </h2>
      <div className="mt-[12px] md:mt-[10px]">{children}</div>
    </section>
  );
}
