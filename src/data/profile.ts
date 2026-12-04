/**
 * Profile data — the single source of truth for personal info.
 * Update this file to change your identity across the whole site.
 */

export const cvConfig = {
  filePath: "/documents/Ayman_Ibnou_El_Mehdi_CV.pdf",
  fileName: "Ayman_Ibnou_El_Mehdi_CV.pdf",
  isAvailable: false,
  unavailableMessage: "CV coming soon",
};

export const linkedInPost = {
  embedUrl: "https://www.linkedin.com/embed/feed/update/urn:li:share:7444145895564124160",
  shareUrl: "https://www.linkedin.com/posts/ayman-ibnou-el-mehdi-35647a3b2_7444145895564124160",
  title: "LinkedIn post by Ayman Ibnou El Mehdi",
};

export const profile = {
  name: "Ayman Ibnou El Mehdi",
  firstName: "Ayman",
  role: "IT Student",
  headline: "IT Student | Aspiring Cybersecurity Professional",
  location: "Morocco",
  email: "",
  github: "https://github.com/aymanibnouelmehdi-coder",
  githubRepo: "https://github.com/aymanibnouelmehdi-coder/portfolio",
  linkedin: "https://www.linkedin.com/in/ayman-ibnou-el-mehdi-35647a3b2/",
  linkedinPost: linkedInPost.shareUrl,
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
    education: {
      institution: "Academic details available upon request",
      degree: "Information Technology studies",
      period: "In progress",
      subjects: [
        "Programming Fundamentals (C, C++)",
        "Database Systems (SQL, Oracle)",
        "Web Technologies",
        "Computer Architecture",
        "Operating Systems",
      ],
      achievements: ["Academic achievements will be added here as they are completed."],
    },
  },
  cvUrl: cvConfig.isAvailable ? cvConfig.filePath : "",
};

export const socialLinks = [
  { label: "GitHub", href: profile.github, icon: "github" as const },
  { label: "LinkedIn", href: profile.linkedin, icon: "linkedin" as const },
];

export const linkedInPostEmbed = {
  url: linkedInPost.embedUrl,
  title: linkedInPost.title,
  height: 638,
  width: 504,
};
