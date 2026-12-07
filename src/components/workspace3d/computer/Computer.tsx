import { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { getScreenContent } from "../../workspace/screenContent";
import { useTypedLines } from "../../workspace/typing";
import { useWorkspace } from "../../workspace/workspaceStore";
import type { ResourceTracker } from "../resources";
import { getTestHook } from "../testHook";
import { buildComputer } from "./buildComputer";
import type { ScreenPainter } from "./screenPainter";

const TYPE_SPEED_MS = 26; // same as TerminalScreen's default
const BLINK_MS = 525; // half of the 1.05 s CSS cycle

/**
 * Types the current section's text, using the exact same content and typing hook
 * as the 2D terminal. Remounted on each section change or acknowledgement, which
 * restarts the typing, as the 2D screen does.
 */
function ScreenDriver({
  painter,
  paused,
  section,
}: {
  painter: ScreenPainter;
  paused: boolean;
  section: Parameters<typeof getScreenContent>[0];
}) {
  const invalidate = useThree((s) => s.invalidate);
  const { title, lines, finalLines } = getScreenContent(section);
  const text = [title, ...lines].join("\n");
  const finalText = [title, ...(finalLines ?? lines)].join("\n");
  // Whichever of the typed and final texts is longer decides the size.
  const fit = useMemo(
    () => (finalText.length > text.length ? finalText : text).split("\n"),
    [text, finalText],
  );
  const visible = useTypedLines({ text, finalText, animate: true, paused, speed: TYPE_SPEED_MS });

  useEffect(() => {
    painter.setLines(visible, fit);
    invalidate();
  }, [painter, visible, fit, invalidate]);

  return null;
}

export function Computer({
  tracker,
  position,
  scale,
  yaw,
}: {
  tracker: ResourceTracker;
  position: [number, number, number];
  scale: number;
  yaw: number;
}) {
  const built = useMemo(() => buildComputer(), []);
  const { painter } = built;
  const invalidate = useThree((s) => s.invalidate);
  const section = useWorkspace((s) => s.section);
  const ackTick = useWorkspace((s) => s.ackTick);
  const resting = useWorkspace((s) => s.resting);

  useEffect(() => {
    tracker.track(painter.texture);
    return () => {
      tracker.release(painter.texture);
      built.dispose();
    };
  }, [built, painter, tracker]);

  useEffect(() => {
    const hook = getTestHook();
    if (hook) hook.screenLines = () => painter.getLines();
  }, [painter]);

  // Power-on, and the glyph metrics once the web font is really there.
  useEffect(() => {
    painter.trigger("boot", performance.now());
    void document.fonts?.ready.then(() => {
      painter.markDirty();
      invalidate();
    });
    invalidate();
  }, [painter, invalidate]);

  useEffect(() => {
    if (ackTick === 0) return;
    painter.trigger("flicker", performance.now());
    invalidate();
  }, [ackTick, painter, invalidate]);

  // Cursor blink: stops while the visitor rests, so an idle page renders nothing.
  useEffect(() => {
    if (resting) {
      painter.setCursor(true);
      invalidate();
      return;
    }
    let on = true;
    const id = window.setInterval(() => {
      on = !on;
      painter.setCursor(on);
      invalidate();
    }, BLINK_MS);
    return () => window.clearInterval(id);
  }, [resting, painter, invalidate]);

  // Paint inside the render loop, and only when something changed.
  useFrame((state) => {
    if (painter.needsFrame && painter.paint(performance.now())) state.invalidate();
  });

  return (
    <group position={position} rotation={[0, yaw, 0]} scale={scale}>
      <primitive object={built.root} />
      <ScreenDriver
        key={`${section}-${ackTick}`}
        painter={painter}
        paused={resting}
        section={section}
      />
    </group>
  );
}
