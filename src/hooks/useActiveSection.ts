import { useEffect, useRef, useState } from "react";
import { workspaceStore } from "../components/workspace/workspaceStore";
import type { SectionId } from "../components/workspace/workspaceStore";

/** Share of the viewport height, from the top, where a section counts as "current". */
const READING_LINE = 0.35;

/**
 * Tracks which section is under the reading line, from scroll position rather
 * than visible area, so tall sections are never missed. Returns "#id" of the
 * current nav section ("" while the hero is current) and publishes the current
 * section, hero included, to the workspace store. `navIds` must be in page order.
 */
export function useActiveSection(navIds: string[]) {
  const [activeSection, setActiveSection] = useState("");
  const key = navIds.join(",");
  const frame = useRef(0);

  useEffect(() => {
    const ids = key.split(",");

    const compute = () => {
      frame.current = 0;
      const line = window.innerHeight * READING_LINE;
      let current = "hero";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) current = ids[ids.length - 1];

      setActiveSection(current === "hero" ? "" : `#${current}`);
      workspaceStore.setSection(current as SectionId);
    };

    const schedule = () => {
      if (!frame.current) frame.current = window.requestAnimationFrame(compute);
    };

    compute();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      if (frame.current) window.cancelAnimationFrame(frame.current);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [key]);

  return activeSection;
}
