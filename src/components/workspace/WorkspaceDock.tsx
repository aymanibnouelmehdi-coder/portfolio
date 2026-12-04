import { useEffect, useState } from "react";
import { TerminalScreen } from "./TerminalScreen";
import { useWorkspace } from "./workspaceStore";
import "./workspace.css";

const SHOW_MS = 3500;

/**
 * Once the hero has scrolled away, the terminal reappears for a moment at each
 * section change so the navigation reaction stays visible. Never blocks input,
 * and only exists from 1680px up, where the page margin is wide enough to hold it.
 */
export function WorkspaceDock() {
  const section = useWorkspace((s) => s.section);
  const sectionTick = useWorkspace((s) => s.sectionTick);
  const [dismissedTick, setDismissedTick] = useState(0);
  const shown = sectionTick > 0 && section !== "hero" && dismissedTick !== sectionTick;

  useEffect(() => {
    if (!shown) return;
    const t = window.setTimeout(() => setDismissedTick(sectionTick), SHOW_MS);
    return () => window.clearTimeout(t);
  }, [shown, sectionTick]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed bottom-5 right-5 z-40 hidden aspect-[442/350] w-52 rounded-xl border-[5px] border-[#e8e5d3] shadow-[0_14px_40px_-18px_rgba(0,0,0,0.7)] transition-opacity duration-300 min-[1680px]:block ${
        shown ? "opacity-100" : "opacity-0"
      }`}
    >
      <div className="relative h-full w-full overflow-hidden rounded-md">
        {shown && (
          <TerminalScreen
            section={section}
            animate
            paused={false}
            ackTick={0}
            boot={false}
            speed={12}
          />
        )}
      </div>
    </div>
  );
}
