import { useEffect, useRef } from "react";
import { workspaceStore } from "./workspaceStore";

const REST_AFTER_MS = 25_000;

/**
 * Feeds the shared workspace store from the page: rest after inactivity or a
 * hidden tab, curiosity over links and the terminal, acknowledgement on in-page
 * links. Mode-agnostic: called once by the stage, whatever scene is showing.
 */
export function useWorkspaceInput(live: boolean, fine: boolean) {
  const lastActive = useRef(0);

  // Rest after inactivity or when the tab is hidden.
  useEffect(() => {
    if (!live) return;
    lastActive.current = Date.now();
    const wake = () => {
      lastActive.current = Date.now();
      workspaceStore.setResting(document.hidden);
    };
    const check = window.setInterval(() => {
      if (Date.now() - lastActive.current > REST_AFTER_MS) workspaceStore.setResting(true);
    }, 5000);
    const onVisibility = () => (document.hidden ? workspaceStore.setResting(true) : wake());
    const events = ["pointermove", "keydown", "scroll", "touchstart"] as const;
    events.forEach((e) => window.addEventListener(e, wake, { passive: true }));
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(check);
      events.forEach((e) => window.removeEventListener(e, wake));
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [live]);

  // Curiosity on links, buttons and the terminal; acknowledgement on in-page links.
  useEffect(() => {
    if (!live || !fine) return;
    const onOver = (e: PointerEvent) => {
      const t = e.target as Element | null;
      workspaceStore.setCurious(Boolean(t?.closest("#hero a, #hero button, [data-workspace-hover]")));
    };
    const onClick = (e: MouseEvent) => {
      const t = e.target as Element | null;
      if (t?.closest('a[href^="#"]')) workspaceStore.acknowledge();
    };
    window.addEventListener("pointerover", onOver, { passive: true });
    window.addEventListener("click", onClick, { passive: true });
    return () => {
      window.removeEventListener("pointerover", onOver);
      window.removeEventListener("click", onClick);
      workspaceStore.setCurious(false);
    };
  }, [live, fine]);
}
