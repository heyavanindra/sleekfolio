import type { ResumeData, ResumeTextRun } from "@/data/resume";
import { ResumeHeader } from "./resume-header";
import { ResumeSection } from "./resume-section";

interface ResumeDocumentProps {
  data: ResumeData;
}

function bulletKey(runs: ResumeTextRun[]) {
  return runs.map((run) => (typeof run === "string" ? run : run.text)).join("");
}

function renderRuns(runs: ResumeTextRun[]) {
  let offset = 0;
  return runs.map((run) => {
    const text = typeof run === "string" ? run : run.text;
    const key = `${offset}-${text}`;
    offset += text.length;

    if (typeof run === "string") {
      return <span key={key}>{run}</span>;
    }

    if (run.bold) {
      return (
        <strong key={key} className="font-semibold text-[#EDEDEF]">
          {run.text}
        </strong>
      );
    }

    return <span key={key}>{run.text}</span>;
  });
}

function ResumeBulletList({ bullets }: { bullets: ResumeTextRun[][] }) {
  return (
    <ul className="resume-bullets mt-[9px] space-y-[8px] md:mt-[6px] md:space-y-[5px]">
      {bullets.map((bullet) => (
        <li
          key={bulletKey(bullet)}
          className="resume-bullet relative pl-[14px] text-[13.5px] leading-[1.62] text-[#B4B4BA] md:pl-[12px] md:text-[11.5px] md:leading-[1.54]"
        >
          <span
            aria-hidden="true"
            className="resume-bullet-marker absolute left-0 text-[#55555C] select-none"
          >
            &ndash;
          </span>
          {renderRuns(bullet)}
        </li>
      ))}
    </ul>
  );
}

export function ResumeDocument({ data }: ResumeDocumentProps) {
  return (
    <article
      aria-label={`Resume of ${data.personal.name}`}
      className="resume-document mx-auto w-full rounded-[12px] border border-[#1C1D1F] bg-[#0F0F10] px-5 py-6 text-[#B4B4BA] corner-squircle sm:px-8 sm:py-9 md:max-w-[794px] md:px-12 md:py-11 lg:px-[54px] lg:py-[48px]"
    >
      <ResumeHeader personal={data.personal} />

      <ResumeSection id="resume-experience" title="Experience">
        <div className="resume-entries space-y-[24px] md:space-y-[18px]">
          {data.experience.map((entry) => (
            <div
              key={`${entry.company}-${entry.role}`}
              className="resume-entry"
            >
              <div className="resume-entry-grid grid grid-cols-1 gap-y-0.5 sm:grid-cols-[1fr_auto] sm:items-baseline sm:gap-x-4 sm:gap-y-[2px]">
                <h3 className="resume-entry-title text-[15px] leading-[1.35] font-semibold text-[#EDEDEF] sm:col-start-1 sm:row-start-1 md:text-[12.5px]">
                  {entry.role}
                </h3>
                <p className="resume-meta text-[13.5px] leading-[1.4] text-[#9A9AA2] italic sm:col-start-1 sm:row-start-2 md:text-[11.5px] md:text-[#8A8A91]">
                  {entry.company}
                </p>
                <p className="resume-date mt-0.5 text-[12px] leading-[1.35] text-[#808088] tabular-nums sm:col-start-2 sm:row-start-1 sm:mt-0 sm:text-right md:text-[10.5px] md:text-[#8A8A91]">
                  {entry.period}
                </p>
              </div>
              <ResumeBulletList bullets={entry.bullets} />
            </div>
          ))}
        </div>
      </ResumeSection>

      <ResumeSection id="resume-skills" title="Technical Skills">
        <dl className="resume-skills space-y-[8px] md:space-y-[4.5px]">
          {data.skills.map((group) => (
            <div
              key={group.category}
              className="resume-skill-row text-[13.5px] leading-[1.56] text-[#B4B4BA] md:text-[11.5px] md:leading-[1.48]"
            >
              <dt className="resume-skill-label inline font-semibold text-[#EDEDEF]">
                {group.category}:{" "}
              </dt>
              <dd className="inline text-[#B4B4BA]">
                {group.items.join(", ")}
              </dd>
            </div>
          ))}
        </dl>
      </ResumeSection>

      <ResumeSection id="resume-projects" title="Projects">
        <div className="resume-entries space-y-[24px] md:space-y-[18px]">
          {data.projects.map((project) => (
            <div key={project.name} className="resume-entry">
              <div className="resume-entry-grid grid grid-cols-1 gap-y-0.5 sm:grid-cols-[1fr_auto] sm:items-baseline sm:gap-x-4 sm:gap-y-[2px]">
                <h3 className="resume-entry-title text-[15px] leading-[1.35] font-semibold text-[#EDEDEF] sm:col-start-1 sm:row-start-1 md:text-[12.5px]">
                  {project.name}
                </h3>
                <p className="resume-meta text-[13px] leading-[1.4] text-[#9A9AA2] italic sm:col-start-1 sm:row-start-2 md:text-[11.5px] md:text-[#8A8A91]">
                  {project.stack}
                </p>
                <p className="resume-date mt-0.5 text-[12px] leading-[1.35] text-[#808088] tabular-nums sm:col-start-2 sm:row-start-1 sm:mt-0 sm:text-right md:text-[10.5px] md:text-[#8A8A91]">
                  {project.date}
                </p>
                <div className="resume-project-links mt-1.5 flex flex-wrap items-center gap-x-3.5 text-[12.5px] leading-[1.4] sm:col-start-2 sm:row-start-2 sm:mt-0 sm:justify-end sm:gap-x-1.5 md:text-[10.5px]">
                  {project.links.map((link, index) => (
                    <span
                      key={link.label}
                      className="inline-flex items-center gap-x-1.5"
                    >
                      {index > 0 && (
                        <span
                          aria-hidden="true"
                          className="resume-sep hidden text-[#4A4A52] select-none sm:inline"
                        >
                          &middot;
                        </span>
                      )}
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={link.ariaLabel}
                        className="rounded-xs font-medium text-[#D2D2D8] underline decoration-[#323338] underline-offset-[3px] transition-colors duration-150 hover:text-[#EDEDEF] hover:decoration-[#EDEDEF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      >
                        {link.label}
                      </a>
                    </span>
                  ))}
                </div>
              </div>

              <ResumeBulletList bullets={project.bullets} />
            </div>
          ))}
        </div>
      </ResumeSection>

      <ResumeSection id="resume-education" title="Education">
        <div className="space-y-[10px]">
          {data.education.map((entry) => (
            <div key={entry.degree} className="resume-entry">
              <div className="resume-entry-grid grid grid-cols-1 gap-y-0.5 sm:grid-cols-[1fr_auto] sm:items-baseline sm:gap-x-4 sm:gap-y-[2px]">
                <h3 className="resume-entry-title text-[15px] leading-[1.35] font-semibold text-[#EDEDEF] sm:col-start-1 sm:row-start-1 md:text-[12.5px]">
                  {entry.degree}
                </h3>
                <p className="resume-meta text-[13.5px] leading-[1.4] text-[#9A9AA2] italic sm:col-start-1 sm:row-start-2 md:text-[11.5px] md:text-[#8A8A91]">
                  {entry.institution}
                </p>
                <p className="resume-date mt-0.5 text-[12px] leading-[1.35] text-[#808088] tabular-nums sm:col-start-2 sm:row-start-1 sm:mt-0 sm:text-right md:text-[10.5px] md:text-[#8A8A91]">
                  {entry.graduation}
                </p>
              </div>
            </div>
          ))}
        </div>
      </ResumeSection>
    </article>
  );
}
