export type CertificationStatus = "completed" | "in-progress";

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  status: CertificationStatus;
  issuedDate?: string;
  credentialUrl?: string;
  credentialId?: string;
  certificatePdf?: string;
  skills: string[];
  description: string;
}

export interface CourseInProgress {
  id: string;
  name: string;
  issuer: string;
  status: "in-progress";
  skills: string[];
  description: string;
}

// Completed certifications will appear here
export const certifications: Certification[] = [
  // Add completed certifications here using the structure below:
  // {
  //   id: "credential-id",
  //   name: "Certification Name",
  //   issuer: "Issuing Organization",
  //   status: "completed",
  //   issuedDate: "March 2026",
  //   credentialUrl: "https://example.com/verify/credential-id",
  //   credentialId: "ABC123XYZ",
  //   certificatePdf: "/documents/certifications/example-certificate.pdf",
  //   skills: ["Skill 1", "Skill 2"],
  //   description: "A brief description of the credential and what it demonstrates.",
  // },
];

// Courses currently in progress
export const coursesInProgress: CourseInProgress[] = [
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
  {
    id: "cpp-oop",
    name: "C++ Object-Oriented Programming",
    issuer: "University / Self-study",
    status: "in-progress",
    skills: ["Classes", "Inheritance", "Polymorphism", "Abstraction"],
    description: "Building object-oriented programming skills in C++ through university coursework and personal exercises.",
  },
  {
    id: "networking",
    name: "Computer Networking Fundamentals",
    issuer: "University",
    status: "in-progress",
    skills: ["OSI Model", "TCP/IP", "Routing", "IP Addressing"],
    description: "Foundational networking concepts as part of IT studies.",
  },
];

// Helper function to get certificate download path
export const getCertificatePath = (pdfFile: string): string => pdfFile;

// Helper function to check if certificate PDF exists
export const certificatePdfExists = (pdfFile: string | undefined): boolean => {
  if (!pdfFile) return false;
  return pdfFile.startsWith("/documents/") || pdfFile.startsWith("http");
};
