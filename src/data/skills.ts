/**
 * Skills data — organized by category.
 * Proficiency labels are honest and conservative:
 *   "Currently Learning" | "Familiar With" | "Intermediate" | "Proficient"
 * Never claim a level without confirmation.
 */

export type Proficiency =
  | "Currently Learning"
  | "Familiar With"
  | "Intermediate"
  | "Proficient";

export interface Skill {
  name: string;
  description: string;
  proficiency: Proficiency;
  icon: string; // lucide icon key
}

export interface SkillCategory {
  id: string;
  title: string;
  description: string;
  skills: Skill[];
}

export const skillCategories: SkillCategory[] = [
  {
    id: "programming",
    title: "Programming",
    description: "Languages and programming fundamentals",
    skills: [
      {
        name: "C",
        description: "Procedural programming, memory management, systems fundamentals.",
        proficiency: "Intermediate",
        icon: "code",
      },
      {
        name: "C++",
        description: "Object-oriented programming — currently building strong foundations.",
        proficiency: "Currently Learning",
        icon: "braces",
      },
      {
        name: "Python",
        description: "Scripting, automation, and problem-solving — beginner level.",
        proficiency: "Currently Learning",
        icon: "terminal",
      },
    ],
  },
  {
    id: "databases",
    title: "Databases",
    description: "Data modeling and querying",
    skills: [
      {
        name: "SQL",
        description: "Relational queries, schema design, and data manipulation.",
        proficiency: "Familiar With",
        icon: "database",
      },
      {
        name: "Oracle",
        description: "Oracle Database fundamentals — SQL, PL/SQL basics, and tools.",
        proficiency: "Familiar With",
        icon: "database",
      },
    ],
  },
  {
    id: "tools",
    title: "Tools & Development",
    description: "Daily development workflow",
    skills: [
      {
        name: "Visual Studio Code",
        description: "Primary editor — extensions, debugging, integrated terminal.",
        proficiency: "Intermediate",
        icon: "squareCode",
      },
      {
        name: "Git",
        description: "Version control — commits, branches, and pull requests.",
        proficiency: "Intermediate",
        icon: "gitBranch",
      },
      {
        name: "GitHub",
        description: "Remote repositories and collaborative workflows.",
        proficiency: "Intermediate",
        icon: "github",
      },
    ],
  },
  {
    id: "systems",
    title: "Systems & Networking",
    description: "Operating systems and network fundamentals",
    skills: [
      {
        name: "macOS",
        description: "Daily driver — terminal, shell scripting, and developer workflow.",
        proficiency: "Proficient",
        icon: "laptop",
      },
      {
        name: "Windows",
        description: "Comfortable with Windows environments and administration basics.",
        proficiency: "Intermediate",
        icon: "monitor",
      },
      {
        name: "Linux",
        description: "Knowledge developing — terminal, filesystem, and package management.",
        proficiency: "Currently Learning",
        icon: "server",
      },
      {
        name: "Networking Fundamentals",
        description: "OSI model, IP addressing, and protocols — actively studying.",
        proficiency: "Currently Learning",
        icon: "network",
      },
    ],
  },
  {
    id: "cybersecurity",
    title: "Cybersecurity",
    description: "Future specialization — actively preparing",
    skills: [],
  },
];
