/**
 * Profile data — the single source of truth for personal info.
 * Update this file to change your identity across the whole site.
 */

export const profile = {
  name: "Your Name",
  firstName: "Your",
  role: "IT Student",
  headline: "IT Student | Aspiring Cybersecurity Professional",
  location: "Morocco",
  email: "your.email@example.com",
  github: "https://github.com/yourusername",
  linkedin: "https://www.linkedin.com/in/yourusername",
  bio: "I'm an IT student passionate about building strong technical foundations in programming, databases, and networking — with a clear goal to specialize in cybersecurity. I'm currently learning C++, Python, and networking fundamentals, and I document my progress through practical projects.",
  about: {
    journey: [
      "My journey into technology started with curiosity about how software and systems work under the hood. I began with C to understand memory and systems-level programming, then expanded into C++ and Python.",
      "Studying IT at university gave me a structured foundation in databases (SQL, Oracle) and software development. I'm now deepening my understanding of computer networking and preparing to enter cybersecurity.",
      "What draws me to cybersecurity is the combination of logic, systems thinking, and continuous problem-solving — the same skills I'm building today through programming and networking.",
    ],
    whyCybersecurity: "I'm drawn to cybersecurity because it sits at the intersection of systems thinking, logic, and constant learning. I want to understand how systems are built so I can learn how to protect them — and eventually help others do the same.",
    longTerm: [
      "Build a solid foundation in computer networking, Linux, and system administration.",
      "Learn ethical hacking and penetration testing methodologies.",
      "Specialize in cybersecurity, with a focus on security automation and offensive security.",
      "Contribute to security research and open-source security tooling.",
    ],
    // Academic background — placeholders, update when known.
    education: {
      institution: "Your University Name",
      degree: "Bachelor's in Information Technology",
      period: "20XX — 20XX",
      subjects: [
        "Programming Fundamentals (C, C++)",
        "Database Systems (SQL, Oracle)",
        "Web Technologies",
        "Computer Architecture",
        "Operating Systems",
      ],
      achievements: ["Placeholder — add academic achievements here."],
    },
  },
  // Downloadable CV — set to the actual file path when available.
  cvUrl: null as string | null,
};

export const socialLinks = [
  { label: "GitHub", href: profile.github, icon: "github" as const },
  { label: "LinkedIn", href: profile.linkedin, icon: "linkedin" as const },
];
