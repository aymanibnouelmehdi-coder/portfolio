export type TimelineItem = {
  id: string;
  title: string;
  description: string;
  category: "completed" | "currently-learning" | "next-goals" | "future-specialization";
  date?: string;
  tags?: string[];
  icon?: string;
};

export const timelineItems: TimelineItem[] = [
  // Completed
  {
    id: "c-fundamentals",
    title: "C Programming Fundamentals",
    description: "Established strong foundations in procedural programming, pointers, and memory management.",
    category: "completed",
    date: "2024",
    tags: ["C", "Programming", "Fundamentals"],
    icon: "code",
  },
  {
    id: "sql-fundamentals",
    title: "SQL & Oracle Fundamentals",
    description: "Learned relational database concepts, queries, and Oracle basics.",
    category: "completed",
    date: "2024",
    tags: ["SQL", "Oracle", "Databases"],
    icon: "database",
  },
  {
    id: "git-workflow",
    title: "Git & GitHub Workflow",
    description: "Proficient with version control, commits, branches, and remote collaboration.",
    category: "completed",
    date: "2024",
    tags: ["Git", "GitHub", "Tools"],
    icon: "gitBranch",
  },

  // Currently Learning
  {
    id: "cpp-oop",
    title: "C++ Object-Oriented Programming",
    description: "Studying classes, inheritance, polymorphism, and design patterns in C++.",
    category: "currently-learning",
    tags: ["C++", "OOP", "University"],
    icon: "braces",
  },
  {
    id: "cisco-python",
    title: "Cisco Networking Academy Python Courses",
    description: "Python Essentials 1 & 2 — building solid Python fundamentals.",
    category: "currently-learning",
    tags: ["Python", "Cisco", "Certification"],
    icon: "terminal",
  },
  {
    id: "networking",
    title: "Computer Networking Fundamentals",
    description: "OSI model, TCP/IP, IP addressing, and network protocols.",
    category: "currently-learning",
    tags: ["Networking", "TCP/IP", "University"],
    icon: "network",
  },

  // Next Goals
  {
    id: "linux",
    title: "Linux System Administration",
    description: "Command-line proficiency, filesystem, users, permissions, and basic server administration.",
    category: "next-goals",
    tags: ["Linux", "CLI", "Systems"],
    icon: "server",
  },
  {
    id: "python-advanced",
    title: "Advanced Python & Automation",
    description: "File I/O, modules, error handling, and security-focused scripting.",
    category: "next-goals",
    tags: ["Python", "Automation"],
    icon: "terminal",
  },
  {
    id: "cybersecurity-fundamentals",
    title: "Cybersecurity Fundamentals",
    description: "Security principles, threat modeling, and basic defensive practices.",
    category: "next-goals",
    tags: ["Cybersecurity", "Security"],
    icon: "shield",
  },

  // Future Specialization
  {
    id: "ethical-hacking",
    title: "Ethical Hacking & Penetration Testing",
    description: "Methodologies, tool usage, and practical labs. Targeted learning after fundamentals.",
    category: "future-specialization",
    tags: ["Ethical Hacking", "Penetration Testing"],
    icon: "shieldAlert",
  },
  {
    id: "security-automation",
    title: "Security Automation & Scripting",
    description: "Automating security tasks with Python and security tools.",
    category: "future-specialization",
    tags: ["Security Automation", "Python"],
    icon: "cpu",
  },
  {
    id: "network-security",
    title: "Network Security & Administration",
    description: "Firewalls, VPNs, IDS/IPS, and secure network design principles.",
    category: "future-specialization",
    tags: ["Network Security", "Firewalls"],
    icon: "lock",
  },
];

/** Derive sections for components */
export const timelineByCategory = {
  "currently-learning": timelineItems.filter((i) => i.category === "currently-learning"),
  completed: timelineItems.filter((i) => i.category === "completed"),
  "next-goals": timelineItems.filter((i) => i.category === "next-goals"),
  "future-specialization": timelineItems.filter((i) => i.category === "future-specialization"),
};
