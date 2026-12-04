import { certifications, coursesInProgress } from "../../data/certifications";
import { profile } from "../../data/profile";
import { projects } from "../../data/projects";
import { skillCategories } from "../../data/skills";
import type { SectionId } from "./workspaceStore";

export interface ScreenContent {
  title: string;
  lines: string[];
  /** Lines shown once the typing has finished, when they differ from `lines`. */
  finalLines?: string[];
}

/** Everything shown on the CRT is derived from src/data, never typed by hand. */
export function getScreenContent(section: SectionId): ScreenContent {
  switch (section) {
    case "about":
      return {
        title: "USER PROFILE",
        lines: [
          `NAME: ${profile.name.toUpperCase()}`,
          `ROLE: ${profile.role.toUpperCase()}`,
          `LOCATION: ${profile.location.toUpperCase()}`,
        ],
      };
    case "skills":
      return {
        title: "SKILLS DATABASE",
        lines: skillCategories.map((c) =>
          c.skills.length > 0
            ? `${c.title.toUpperCase()}: ${c.skills.length}\u00a0LISTED`
            : `${c.title.toUpperCase()}: PREPARING`,
        ),
      };
    case "projects": {
      const published = projects.filter((p) => !p.placeholder).length;
      return {
        title: "PROJECTS INITIALIZED",
        lines: [`SLOTS RESERVED: ${projects.length}`, `PUBLISHED: ${published}`],
      };
    }
    case "certifications": {
      const done = certifications.filter((c) => c.status === "completed").length;
      const open =
        coursesInProgress.length +
        certifications.filter((c) => c.status === "in-progress").length;
      return {
        title: "CREDENTIALS DATABASE",
        lines: [`COMPLETED: ${done}`, `COURSES IN PROGRESS: ${open}`],
      };
    }
    case "contact":
      return {
        title: "CONNECTION ESTABLISHED",
        lines: [
          "CHANNELS: GITHUB, LINKEDIN",
          `EMAIL: ${profile.email.trim() ? "AVAILABLE" : "NOT PUBLISHED YET"}`,
        ],
      };
    default:
      return {
        title: "SYSTEM READY",
        lines: [
          `WELCOME TO ${profile.firstName.toUpperCase()}'S DIGITAL WORKSPACE`,
          "LOADING PORTFOLIO...",
        ],
        finalLines: [
          `WELCOME TO ${profile.firstName.toUpperCase()}'S DIGITAL WORKSPACE`,
          "PORTFOLIO LOADED",
        ],
      };
  }
}
