export type CertificationStatus = "completed" | "in-progress";

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  status: CertificationStatus;
  issuedDate?: string;
  credentialUrl?: string;
  skills: string[];
  description: string;
  imageUrl?: string;
}

export const certifications: Certification[] = [
  {
    id: "cisco-python-1",
    name: "Cisco Networking Academy — Python Essentials 1",
    issuer: "Cisco Networking Academy",
    status: "in-progress",
    skills: ["Python Fundamentals", "Scripting Basics"],
    description: "Cisco Networking Academy course covering Python syntax, data types, control structures, and beginner programming concepts.",
  },
  {
    id: "cisco-python-2",
    name: "Cisco Networking Academy — Python Essentials 2",
    issuer: "Cisco Networking Academy",
    status: "in-progress",
    skills: ["Data Structures in Python", "Object-Oriented Basics"],
    description: "Advanced Python concepts and practical programming patterns.",
  },
];

export const coursesInProgress = [
  {
    id: "cpp-oop",
    name: "C++ Object-Oriented Programming",
    issuer: "University / Self-study",
    status: "in-progress" as const,
    skills: ["Classes", "Inheritance", "Polymorphism", "Abstraction"],
    description: "Building object-oriented programming skills in C++ through university coursework and personal exercises.",
  },
  {
    id: "networking",
    name: "Computer Networking Fundamentals",
    issuer: "University",
    status: "in-progress" as const,
    skills: ["OSI Model", "TCP/IP", "Routing", "IP Addressing"],
    description: "Foundational networking concepts as part of IT studies.",
  },
];
