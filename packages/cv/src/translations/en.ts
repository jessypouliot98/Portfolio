import { Translation } from "./types";

export const en = {
  fileName: "CV Jessy Pouliot - Full-Stack (en)",
  fileName_react: "CV Jessy Pouliot - React (en)",
  title: "Jessy Pouliot",
  subtitle: "Senior Frontend Developer — React & React Native",
  subtitle_react: "Senior React & React Native Developer",
  presentation: "Frontend engineer specializing in React, React Native, and TypeScript, with full-stack experience designing performant product interfaces and the APIs behind them. Brings end-to-end ownership across UI architecture, state management, performance optimization, and cross-functional delivery in web and mobile products.",
  presentation_react: "Senior React and React Native engineer focused on fast, resilient, accessible product experiences. Combines frontend depth in TypeScript, state management, and UI architecture with practical full-stack experience across APIs, PostgreSQL, Redis, and developer tooling.",
  contact: {
    items: [
      { type: "email", label: "jessypouliot98@gmail.com", url: "mailto:jessypouliot98@gmail.com" },
      { type: "phone", label: "(514) 267-2784", url: "tel:15142672784" },
      { type: "linkedin", label: "/in/jessypouliot", url: "https://linkedin.com/in/jessypouliot" },
      { type: "github", label: "/jessypouliot98", url: "https://github.com/jessypouliot98" },
      { type: "website", label: "jessypouliot.ca", url: "https://jessypouliot.ca" },
    ],
    type: {
      email: "Email",
      phone: "Phone",
      linkedin: "LinkedIn",
      github: "GitHub",
      website: "Portfolio"
    }
  },
  languages: {
    title: "Languages",
    items: [
      { label: "French", capacity: "Native" },
      { label: "English", capacity: "Professional" },
      // { label: "Japanese", capacity: "Learning" },
    ]
  },
  technologies: {
    title: "Technologies",
    items: [
      { type: "frontend", label: "React" },
      { type: "frontend", label: "React Native" },
      { type: "frontend", label: "TypeScript" },
      { type: "frontend", label: "JavaScript" },
      { type: "frontend", label: "HTML" },
      { type: "frontend", label: "CSS" },
      { type: "frontend", label: "Tailwind CSS" },
      { type: "frontend", label: "Radix UI" },
      { type: "frontend", label: "Redux" },
      { type: "frontend", label: "React Query" },
      { type: "backend", label: "Node.js" },
      { type: "backend", label: "Next.js" },
      { type: "backend", label: "tRPC" },
      { type: "backend", label: "PostgreSQL" },
      { type: "backend", label: "Redis" },
      { type: "tools", label: "Docker" },
      { type: "tools", label: "CI/CD (GitHub Actions)" },
      { type: "other", label: "PHP" }
    ]
  },
  education: {
    title: "Education",
    items: [
      {
        school: "Cégep de Saint-Jérôme",
        certification: "Techniques d'intégration multimédia",
        completedOn: "2019",
        content: [
          { "text": "Front-end: HTML, CSS, JavaScript, React" },
          { "text": "Back-end: PHP, Laravel, MySQL" },
          { "text": "Game development: Unity3D, C#, ActionScript" },
          { "text": "Graphic design and UI/UX" }
        ]
      }
    ]
  },
  strengths: {
    title: "Strengths",
    items: [
      { title: "UI architecture & performance", description: "Designs maintainable interfaces and systematically resolves rendering, state-management, and usability bottlenecks." },
      { title: "Cross-functional delivery", description: "Works closely with design, product, and backend partners to turn product requirements into polished web and mobile experiences." },
      { title: "End-to-end ownership", description: "Comfortable taking features from architecture through delivery, including the frontend, API layer, data, and developer workflows." },
    ]
  },
  experience: {
    title: "Professional Experiences",
    items: [
      {
        title: "Frontend Developer",
        company: "Xsolla",
        location: "Montreal, QC",
        locationType: "remote",
        from: "March 2026",
        stack: [
          "React",
          "TypeScript",
          "Redux",
          "Vanilla CSS",
          "React Query"
        ]
      },
      {
        title: "Senior Mobile Developer",
        company: "National Bank of Canada",
        location: "Montreal, QC",
        locationType: "hybrid",
        positionType: "contract",
        from: "March 2025",
        to: "December 2025",
        stack: [
          "React Native",
          "TypeScript",
          "GraphQL",
          "Redux Saga",
          "React Query"
        ],
        content: [
          { text: "Owned the account transactions rewrite using modern React Native patterns, delivering a simpler, maintainable architecture that supports future development and platform stability" },
          { text: "Improved user experience by introducing loading state animations and robust error handling, increasing clarity and reliability during critical transaction flows" },
          { text: "Designed and implemented a customizable local API-mocking system, enabling developers to simulate complex account scenarios and accelerate development and testing" },
          { text: "Provided cross-team code reviews and architectural guidance, improving consistency around performance, type safety, and React Native best practices for engineers beyond the immediate team" }
        ]
      },
      {
        title: "Senior Full-Stack Developer",
        company: "GardaWorld (ECAM.ai)",
        location: "Montreal, QC",
        locationType: "remote",
        positionType: "contract",
        from: "December 2022",
        to: "February 2025",
        stack: [
          "React",
          "Next.js",
          "TypeScript",
          "TailwindCSS",
          "PostgreSQL",
          "Redis",
          "Docker",
          "Radix UI"
        ],
        content: [
          { text: "Led the monorepo architecture for web and mobile applications using Turborepo, enabling shared code and unified build workflows" },
          { text: "Led a ground-up website rewrite, building a reusable UI library and delivering advanced UX features including drag-and-drop CCTV dashboards, infinite paging, and geometry-based camera masking that improved usability for internal operations teams" },
          { text: "Designed and implemented a type-safe API layer using tRPC across the monorepo, enabling fast, reliable development and consistent API usage between web and mobile applications" },
          { text: "Built and optimized PostgreSQL- and Redis-backed APIs, supporting CRUD, processed queries, and keyset pagination; improved performance through query plan analysis, indexing, SQL function optimization, and query preprocessing" }
        ]
      },
      { contentBreak: true },
      {
        title: "Frontend Developer",
        company: "RenoRun",
        location: "Montreal, QC",
        locationType: "remote",
        from: "September 2021",
        to: "November 2022",
        stack: [
          "Next.js",
          "React",
          "React Native",
          "TypeScript",
          "Redux"
        ],
        content: [
          { text: "Collaborated with design and product to deliver resilient mobile and web features, balancing polished user experiences with long-term maintainability" },
          { text: "Built foundational mobile components and resolved complex issues in legacy codebases through systematic root-cause analysis" },
          { text: "Won the 2021 internal hackathon by delivering a CMS-driven content system with CDN JSON caching, reducing copy-update turnaround from weeks to minutes" }
        ]
      },
      {
        title: "Full Stack Developer",
        company: "Activix Inc.",
        location: "Canada",
        locationType: "remote",
        positionType: "full-time",
        from: "March 2020",
        to: "September 2021",
        stack: [
          "React Native",
          "React",
          "Redux",
          "JavaScript",
          "CSS"
        ],
        content: [
          { text: "Maintained multiple frontend and backend codebases while delivering new CRM functionality to help sales teams improve results" },
          { text: "Implemented a video-sharing solution that helped sales teams adapt during the pandemic" },
          { text: "Supported junior developers with React Native best practices and led large-scale codebase refactoring" }
        ]
      },
      {
        title: "WordPress Frontend Developer",
        company: "PAR Design",
        location: "Boisbriand, QC",
        locationType: "on-site",
        positionType: "full-time",
        from: "June 2019",
        to: "February 2020",
        stack: [
          "WordPress",
          "CSS",
          "BEM",
          "Photoshop"
        ],
        content: [
          { text: "Built websites end-to-end from Photoshop designs" },
          { text: "Wrote complex, maintainable CSS using the BEM methodology" },
          { text: "Performed final quality assurance before client delivery" }
        ]
      },
      {
        title: "Intern",
        company: "Stingray Business",
        location: "Boisbriand, QC",
        locationType: "on-site",
        positionType: "full-time",
        from: "March 2019",
        to: "May 2019",
        stack: [
          "JavaScript",
          "CSS"
        ],
        content: [
          { text: "Completed a full-time full-stack development internship" }
        ]
      }
    ]
  }
} satisfies Translation
