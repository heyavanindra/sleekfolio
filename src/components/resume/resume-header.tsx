import type { ResumeData } from "@/data/resume";

interface ResumeHeaderProps {
  personal: ResumeData["personal"];
}

export function ResumeHeader({ personal }: ResumeHeaderProps) {
  const directContacts = personal.contacts.filter((c) => c.kind === "direct");
  const profileContacts = personal.contacts.filter((c) => c.kind === "profile");

  return (
    <header className="resume-doc-header pb-[18px] md:pb-[14px]">
      <h1 className="resume-name text-[25px] leading-[1.15] font-semibold tracking-[-0.025em] text-[#EDEDEF] md:text-[28px]">
        {personal.name}
      </h1>

      <p className="resume-subtitle mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[14px] leading-[1.4] text-[#B4B4BA] md:text-[13px]">
        <span>{personal.title}</span>
        <span aria-hidden="true" className="resume-sep text-[#55555C]">
          &middot;
        </span>
        <span>{personal.location}</span>
      </p>

      {/* Mobile: clean 2-row web contact layout — zero orphan middots on wrap */}
      <address className="resume-contacts-mobile mt-3 flex flex-col gap-2 text-[13px] leading-[1.4] not-italic md:hidden">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[#9898A0]">
          {directContacts.map((contact) => (
            <a
              key={contact.label}
              href={contact.href}
              aria-label={contact.ariaLabel}
              className="rounded-xs tabular-nums underline-offset-[3px] transition-colors duration-150 hover:text-[#EDEDEF] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {contact.label}
            </a>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12.5px]">
          {profileContacts.map((contact) => (
            <a
              key={contact.label}
              href={contact.href}
              aria-label={contact.ariaLabel}
              target={contact.external ? "_blank" : undefined}
              rel={contact.external ? "noopener noreferrer" : undefined}
              className="inline-flex items-center gap-1 rounded-xs font-medium text-[#D2D2D8] underline decoration-[#323338] underline-offset-[3px] transition-colors duration-150 hover:text-[#EDEDEF] hover:decoration-[#EDEDEF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span>{contact.shortLabel ?? contact.label}</span>
              <span aria-hidden="true" className="text-[11px] text-[#6B6B73]">
                &#8599;
              </span>
            </a>
          ))}
        </div>
      </address>

      {/* Desktop & print: single-line traditional resume contact bar */}
      <address className="resume-contacts resume-contacts-desktop mt-1.5 hidden flex-wrap items-center gap-x-1 gap-y-1 text-[10.5px] leading-[1.4] text-[#8A8A91] not-italic md:flex">
        {personal.contacts.map((contact, index) => (
          <span
            key={contact.label}
            className="inline-flex items-center gap-x-1"
          >
            {index > 0 && (
              <span
                aria-hidden="true"
                className="resume-sep px-0.5 text-[#4A4A52] select-none"
              >
                &middot;
              </span>
            )}
            <a
              href={contact.href}
              aria-label={contact.ariaLabel}
              target={contact.external ? "_blank" : undefined}
              rel={contact.external ? "noopener noreferrer" : undefined}
              className="rounded-xs text-[#8A8A91] tabular-nums underline-offset-[3px] transition-colors duration-150 hover:text-[#EDEDEF] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {contact.label}
            </a>
          </span>
        ))}
      </address>
    </header>
  );
}
