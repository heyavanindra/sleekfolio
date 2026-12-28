import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { HomeSnowfall } from "@/components/home-snowfall";
import { ResumeActions } from "@/components/resume/resume-actions";
import { ResumeDocument } from "@/components/resume/resume-document";
import { resumeData } from "@/data/resume";

const inter = Inter({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-resume-sans",
  display: "swap",
});

const RESUME_TITLE = "Resume \u2014 Avanindra Tewari";
const RESUME_DESCRIPTION =
  "Engineering resume of Avanindra Tewari — Software Engineer building React Native, Next.js, TypeScript, Go, and distributed backend systems.";

export const metadata: Metadata = {
  title: {
    absolute: RESUME_TITLE,
  },
  description: RESUME_DESCRIPTION,
  alternates: {
    canonical: "/resume",
  },
  openGraph: {
    title: RESUME_TITLE,
    description: RESUME_DESCRIPTION,
    url: "/resume",
    siteName: "Avanindra Tewari",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: RESUME_TITLE,
    description: RESUME_DESCRIPTION,
  },
};

export default function ResumePage() {
  return (
    <main
      id="main-content"
      className={`${inter.variable} resume-page relative z-10 flex-1 overflow-x-clip px-2.5 pb-16 sm:px-6 md:pb-24 lg:px-8`}
    >
      <div className="resume-print-hide" aria-hidden="true">
        <HomeSnowfall />
      </div>
      <div className="relative z-[2]">
        <ResumeActions
          pdfHref={resumeData.pdfHref}
          downloadFilename={resumeData.downloadFilename}
        />
        <ResumeDocument data={resumeData} />
      </div>
    </main>
  );
}
