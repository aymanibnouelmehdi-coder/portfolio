export type Project = {
  id: string;
  title: string;
  description: string;
  problem: string;
  solution: string;
  techStack: string[];
  category: "programming" | "software-development" | "database" | "networking" | "cybersecurity";
  status: "completed" | "in-progress" | "planned";
  placeholder: boolean;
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
    title: "Programming fundamentals exercise",
    description:
      "Reserved for a small C or C++ exercise — data structures, algorithms, or a console program. The write-up and repository will replace this note once the work exists.",
    problem: "Apply programming concepts in a practical, self-contained example.",
    solution: "",
    techStack: ["C", "C++"],
    category: "programming",
    status: "planned",
    placeholder: true,
    links: {},
    whatILearned: [],
  },
  {
    id: "placeholder-2",
    title: "Python automation script",
    description:
      "Reserved for a Python script that automates a real repetitive task. This entry is a placeholder, not a finished project.",
    problem: "Streamline a manual process using Python.",
    solution: "",
    techStack: ["Python"],
    category: "software-development",
    status: "planned",
    placeholder: true,
    links: {},
    whatILearned: [],
  },
  {
    id: "placeholder-3",
    title: "Relational database design",
    description:
      "Reserved for a SQL or Oracle project: a small schema, the queries that matter, and the modeling decisions behind them.",
    problem: "Model data for a specific domain and implement queries.",
    solution: "",
    techStack: ["SQL", "Oracle"],
    category: "database",
    status: "planned",
    placeholder: true,
    links: {},
    whatILearned: [],
  },
];

export const projectCategories = [
  {
    id: "programming" as const,
    title: "Programming",
    description: "C, C++, and Python work focused on fundamentals.",
    icon: "code" as const,
  },
  {
    id: "software-development" as const,
    title: "Software",
    description: "Small applications and scripts.",
    icon: "puzzle" as const,
  },
  {
    id: "database" as const,
    title: "Databases",
    description: "SQL and Oracle design and queries.",
    icon: "database" as const,
  },
  {
    id: "networking" as const,
    title: "Networking",
    description: "Labs and studies once they are written up.",
    icon: "network" as const,
  },
  {
    id: "cybersecurity" as const,
    title: "Security",
    description: "Practice labs, added only after they are actually done.",
    icon: "shield" as const,
  },
];
