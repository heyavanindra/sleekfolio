export type ResumeTextRun =
  | string
  | {
      text: string;
      bold?: boolean;
    };

export interface ResumeContactItem {
  label: string;
  shortLabel?: string;
  kind: "direct" | "profile";
  href: string;
  external?: boolean;
  ariaLabel: string;
}

export interface ResumeExperienceEntry {
  role: string;
  company: string;
  period: string;
  bullets: ResumeTextRun[][];
}

export interface ResumeSkillCategory {
  category: string;
  items: string[];
}

export interface ResumeProjectLink {
  label: string;
  href: string;
  ariaLabel: string;
}

export interface ResumeProjectEntry {
  name: string;
  date: string;
  stack: string;
  links: ResumeProjectLink[];
  bullets: ResumeTextRun[][];
}

export interface ResumeEducationEntry {
  degree: string;
  institution: string;
  graduation: string;
}

export interface ResumeData {
  pdfHref: string;
  downloadFilename: string;
  personal: {
    name: string;
    title: string;
    location: string;
    contacts: ResumeContactItem[];
  };
  experience: ResumeExperienceEntry[];
  skills: ResumeSkillCategory[];
  projects: ResumeProjectEntry[];
  education: ResumeEducationEntry[];
}

export const resumeData: ResumeData = {
  pdfHref: "/resume.pdf",
  downloadFilename: "Avanindra-Tewari-Resume.pdf",
  personal: {
    name: "Avanindra Tewari",
    title: "Software Engineer",
    location: "Gurugram, India",
    contacts: [
      {
        label: "+91-7068055152",
        kind: "direct",
        href: "tel:+917068055152",
        ariaLabel: "Call Avanindra Tewari at +91-7068055152",
      },
      {
        label: "heyavanindra@gmail.com",
        kind: "direct",
        href: "mailto:heyavanindra@gmail.com",
        ariaLabel: "Email Avanindra Tewari at heyavanindra@gmail.com",
      },
      {
        label: "linkedin.com/in/avanindra-tewari",
        shortLabel: "LinkedIn",
        kind: "profile",
        href: "https://www.linkedin.com/in/avanindra-tewari-5b358525a/",
        external: true,
        ariaLabel: "Avanindra Tewari on LinkedIn",
      },
      {
        label: "github.com/heyavanindra",
        shortLabel: "GitHub",
        kind: "profile",
        href: "https://github.com/heyavanindra",
        external: true,
        ariaLabel: "Avanindra Tewari on GitHub",
      },
      {
        label: "avanindra.in",
        shortLabel: "avanindra.in",
        kind: "profile",
        href: "https://avanindra.in",
        external: true,
        ariaLabel: "Avanindra Tewari personal website",
      },
    ],
  },
  experience: [
    {
      role: "Software Engineer (Associate)",
      company: "Masters\u2019 Union",
      period: "January 2026 \u2013 Present",
      bullets: [
        [
          "Optimized React Native rendering, navigation, and animation lifecycles, achieving a ",
          { text: "52% reduction in screen loading time", bold: true },
          " on low-end Android devices in benchmark testing.",
        ],
        [
          "Contributed to a ",
          { text: "payment reconciliation system", bold: true },
          " leveraging PostgreSQL transactional outbox, BullMQ, and idempotent event processing to ensure reliable payment processing and duplicate-capture recovery.",
        ],
        [
          "Developed an ",
          { text: "event photo processing pipeline", bold: true },
          " integrating AWS Lambda, DynamoDB, and backend services to automate AI-powered face recognition and event gallery management.",
        ],
        [
          "Engineered a ",
          { text: "real-time messaging layer", bold: true },
          " in React Native (Expo), reconciling asynchronous WebSocket events with optimistic client state to maintain responsive and consistent conversations across direct and group chats.",
        ],
      ],
    },
    {
      role: "Technical Development Intern",
      company: "Nivesh Jano (On-Site)",
      period: "April 2025 \u2013 October 2025",
      bullets: [
        [
          "Designed and developed an end-to-end ",
          { text: "Applicant Tracking System (ATS)", bold: true },
          ", integrating job management, candidate assessments, interview scheduling, and hiring workflows with role-based access control.",
        ],
        [
          "Automated candidate intake through an ",
          { text: "IMAP-based email ingestion pipeline", bold: true },
          ", enabling structured data extraction, file processing, and interview scheduling.",
        ],
        [
          "Delivered ",
          { text: "7+ production modules", bold: true },
          " across fintech and recruitment operations using MERN and Next.js, including credit scoring and multilingual workflows.",
        ],
      ],
    },
  ],
  skills: [
    {
      category: "Languages",
      items: ["Go", "Python", "TypeScript", "JavaScript", "Bash"],
    },
    {
      category: "Frontend",
      items: ["React", "Next.js", "React Native"],
    },
    {
      category: "Backend",
      items: [
        "Node.js",
        "Bun",
        "Express.js",
        "Hono",
        "Echo",
        "WebSockets",
        "BullMQ",
      ],
    },
    {
      category: "Databases",
      items: ["PostgreSQL", "Redis", "DynamoDB"],
    },
    {
      category: "Cloud & DevOps",
      items: ["AWS", "Linux", "Docker", "Kubernetes", "GitHub Actions"],
    },
  ],
  projects: [
    {
      name: "Doodle Jam - Real-Time Collaborative Canvas",
      date: "December 2025",
      stack: "Next.js, WebSockets, PostgreSQL, Docker",
      links: [
        {
          label: "GitHub",
          href: "https://github.com/heyavanindra/thecoffeeroom",
          ariaLabel: "View Doodle Jam source code on GitHub",
        },
        {
          label: "Live Demo",
          href: "https://thecoffeeroom.in",
          ariaLabel: "Open Doodle Jam live demo",
        },
      ],
      bullets: [
        [
          {
            text: "Architected a full-stack collaborative drawing platform",
            bold: true,
          },
          " with 4 microservices, enabling real-time synchronization across concurrent users using WebSockets, Redis, and Bull Queue.",
        ],
        [
          "Engineered 8 drawing tools with undo/redo functionality and built a scalable PostgreSQL-backed persistence layer, supporting ",
          { text: "100+ concurrent drawing operations per room", bold: true },
          " with sub-",
          { text: "50ms", bold: true },
          " update latency.",
        ],
        [
          "Automated CI/CD using GitHub Actions and Docker, containerizing 4 services and deploying to a VPS via SSH, increasing deployment automation to ",
          { text: "95%+", bold: true },
          " and reducing deployment time from ",
          { text: "20 minutes to under 3 minutes", bold: true },
          ".",
        ],
      ],
    },
    {
      name: "FastInvo - Invoice Generator",
      date: "November 2025",
      stack: "Next.js 16, TypeScript, React Hook Form, Bun",
      links: [
        {
          label: "GitHub",
          href: "https://github.com/heyavanindra/fastinvo",
          ariaLabel: "View FastInvo source code on GitHub",
        },
        {
          label: "Live Demo",
          href: "https://fastinvo.avanindra.in",
          ariaLabel: "Open FastInvo live demo",
        },
      ],
      bullets: [
        [
          "Built an invoice generation SaaS using Next.js and TypeScript with real-time form validation, PDF generation, and responsive layouts.",
        ],
        [
          "Integrated real-time PDF preview with debounced updates and schema validation to improve user experience and maintain data integrity.",
        ],
      ],
    },
  ],
  education: [
    {
      degree: "Bachelor of Computer Applications",
      institution: "University Of Lucknow, Lucknow",
      graduation: "Graduated: 2025",
    },
  ],
};
