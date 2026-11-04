export type Project = {
  id: string;
  title: string;
  description: string;
  problem: string;
  solution: string;
  techStack: string[];
  category: "programming" | "software-development" | "database" | "networking" | "cybersecurity";
  status: "completed" | "in-progress" | "planned";
  links: {
    github?: string;
    demo?: string;
    video?: string;
  };
  whatILearned: string[];
  screenshots?: string[];
};

export const projects: Project[] = [
  {
    id: "placeholder-1",
    title: "Placeholder Project — Programming Fundamentals",
    description: "A small project demonstrating C or C++ fundamentals, such as data structures, algorithms, or a console application.",
    problem: "To apply programming concepts in a practical, self-contained example.",
    solution: "",
    techStack: ["C", "C++"],
    category: "programming",
    status: "planned",
    links: {
      github: "",
    },
    whatILearned: ["Placeholder — describe the concepts practiced."],
  },
  {
    id: "placeholder-2",
    title: "Placeholder Project — Python Automation Script",
    description: "A Python script automating a repetitive task for learning scripting and automation basics.",
    problem: "Streamlining a manual process using Python.",
    solution: "",
    techStack: ["Python"],
    category: "software-development",
    status: "planned",
    links: { github: "" },
    whatILearned: ["Placeholder — list skills gained."],
  },
  {
    id: "placeholder-3",
    title: "Placeholder Project — Database Design",
    description: "A SQL/Oracle project designing and querying a relational database for a small application.",
    problem: "Modeling data for a specific domain and implementing queries.",
    solution: "",
    techStack: ["SQL", "Oracle"],
    category: "database",
    status: "planned",
    links: { github: "" },
    whatILearned: ["Placeholder — note design decisions."],
  },
];

export const projectCategories = [
  {
    id: "programming" as const,
    title: "Programming",
    description: "C, C++, Python projects focused on algorithms and data structures.",
    icon: "code" as const,
  },
  {
    id: "software-development" as const,
    title: "Software Development",
    description: "Application projects and scripting.",
    icon: "puzzle" as const,
  },
  {
    id: "database" as const,
    title: "Database Projects",
    description: "SQL and Oracle database design and queries.",
    icon: "database" as const,
  },
  {
    id: "networking" as const,
    title: "Networking",
    description: "Network configuration labs, simulations, and studies.",
    icon: "network" as const,
  },
  {
    id: "cybersecurity" as const,
    title: "Cybersecurity Labs",
    description: "Security practice labs and CTF exercises.",
    icon: "shield" as const,
  },
];
