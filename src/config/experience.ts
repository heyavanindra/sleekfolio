export type ExperienceItem = {
  company: string;
  logoId: "mastersUnion" | "niveshJano";
  role: string;
  location?: string;
  employmentType?: string;
  startDate: string;
  endDate: string | null;
  stack?: string[];
  highlights: Array<{
    text: string;
    emphasize?: string;
  }>;
};

export const experienceConfig = {
  section: {
    label: "Experience",
  },
  items: [
    {
      company: "Masters' Union",
      logoId: "mastersUnion" as const,
      role: "Software Developer",
      location: "Gurugram, India",
      employmentType: "Full-time",
      startDate: "2026-01-01",
      endDate: null,
      stack: [
        "React",
        "Next.js",
        "Node.js",
        "Redis",
        "Bull Queue",
        "PostgreSQL",
      ],
      highlights: [
        {
          text: "Optimized React Native rendering, navigation, and animation lifecycles, achieving a 52% reduction in screen loading time on low-end Android devices in benchmark testing.",
          emphasize: "52% reduction in screen loading time",
        },
        {
          text: "Contributed to a payment reconciliation system leveraging PostgreSQL transactional outbox, BullMQ, and idempotent event processing to ensure reliable payment processing and duplicate-capture recovery.",
          emphasize: "payment reconciliation system",
        },
        {
          text: "Developed an event photo processing pipeline integrating AWS Lambda, DynamoDB, and backend services to automate AI-powered face recognition and event gallery management.",
          emphasize: "event photo processing pipeline",
        },
        {
          text: "Engineered a real-time messaging layer in React Native (Expo), reconciling asynchronous WebSocket events with optimistic client state to maintain responsive and consistent conversations across direct and group chats.",
          emphasize: "real-time messaging layer",
        },
      ],
    },
    {
      company: "Nivesh Jano",
      logoId: "niveshJano" as const,
      role: "Technical Development Intern",
      location: "Lucknow, India",
      employmentType: "Internship",
      startDate: "2025-04-01",
      endDate: "2025-10-01",
      stack: ["React", "Next.js", "Node.js", "Express", "MongoDB"],
      highlights: [
        {
          text: "Built 7+ production-grade fintech modules using MERN and Next.js.",
          emphasize: "7+",
        },
        {
          text: "Developed a credit scoring system and role-based CMS that improved HR efficiency by 40%+.",
          emphasize: "40%+",
        },
        {
          text: "Implemented multilingual architecture and automated email processing with IMAP.",
        },
      ],
    },
  ],
};
