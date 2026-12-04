import { useEffect, useState } from "react";
import { workspaceStore } from "../components/workspace/workspaceStore";
import type { SectionId } from "../components/workspace/workspaceStore";

/**
 * Tracks which section is in the reading band. Returns the same value the
 * header always used ("#id" of the last nav section seen) and also publishes
 * the current section, hero included, to the workspace store.
 */
export function useActiveSection(navIds: string[]) {
  const [activeSection, setActiveSection] = useState("");
  const key = navIds.join(",");

  useEffect(() => {
    const ids = key.split(",");
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        const id = visible.target.id;
        if (id !== "hero") setActiveSection(`#${id}`);
        workspaceStore.setSection(id as SectionId);
      },
      { rootMargin: "-20% 0px -55% 0px", threshold: [0.15, 0.4, 0.7] },
    );

    for (const id of ["hero", ...ids]) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [key]);

  return activeSection;
}
