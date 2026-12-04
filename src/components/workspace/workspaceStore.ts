import { useSyncExternalStore } from "react";

export type SectionId =
  | "hero"
  | "about"
  | "skills"
  | "projects"
  | "certifications"
  | "contact";

export interface WorkspaceState {
  section: SectionId;
  /** Increments on every section change after the first. */
  sectionTick: number;
  /** Pointer is over a link or button in the hero. */
  curious: boolean;
  /** Increments when the visitor clicks an in-page link. */
  ackTick: number;
  /** Visitor inactive or tab hidden. */
  resting: boolean;
}

let state: WorkspaceState = {
  section: "hero",
  sectionTick: 0,
  curious: false,
  ackTick: 0,
  resting: false,
};

const listeners = new Set<() => void>();

function set(patch: Partial<WorkspaceState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

export const workspaceStore = {
  getState: () => state,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  setSection(section: SectionId) {
    if (section === state.section) return;
    set({ section, sectionTick: state.sectionTick + 1 });
  },
  setCurious(curious: boolean) {
    if (curious !== state.curious) set({ curious });
  },
  acknowledge() {
    set({ ackTick: state.ackTick + 1 });
  },
  setResting(resting: boolean) {
    if (resting !== state.resting) set({ resting });
  },
};

export function useWorkspace<T>(select: (s: WorkspaceState) => T): T {
  return useSyncExternalStore(
    workspaceStore.subscribe,
    () => select(workspaceStore.getState()),
    () => select(workspaceStore.getState()),
  );
}
