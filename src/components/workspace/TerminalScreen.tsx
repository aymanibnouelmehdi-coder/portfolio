import { useEffect, useState } from "react";
import { getScreenContent } from "./screenContent";
import type { SectionId } from "./workspaceStore";

const SETTLE_MS = 600;

function TypedLines({
  text,
  finalText,
  animate,
  paused,
  speed,
}: {
  text: string;
  finalText: string;
  animate: boolean;
  paused: boolean;
  speed: number;
}) {
  const total = text.length;
  const [count, setCount] = useState(animate ? 0 : total);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    if (!animate || paused || count >= total) return;
    const id = window.setInterval(() => {
      setCount((c) => Math.min(total, c + 1));
    }, speed);
    return () => window.clearInterval(id);
  }, [animate, paused, count, total, speed]);

  // Once typing is done, a short beat later the text becomes its final form.
  useEffect(() => {
    if (!animate || paused || count < total || settled) return;
    const id = window.setTimeout(() => setSettled(true), SETTLE_MS);
    return () => window.clearTimeout(id);
  }, [animate, paused, count, total, settled]);

  const showFinal = !animate || settled;
  const visible = (showFinal ? finalText : text.slice(0, count)).split("\n");
  const last = visible.length - 1;

  return (
    <>
      {visible.map((line, i) => (
        <p key={i} className={i === 0 ? "crt-title" : "crt-line"}>
          {line}
          {i === last && <span className="crt-cursor" />}
        </p>
      ))}
    </>
  );
}

/** The glass of the CRT. Remounts its typed text whenever the section changes. */
export function TerminalScreen({
  section,
  animate,
  paused,
  ackTick,
  boot,
  speed = 26,
}: {
  section: SectionId;
  animate: boolean;
  paused: boolean;
  ackTick: number;
  boot: boolean;
  /** Milliseconds per typed character. */
  speed?: number;
}) {
  const { title, lines, finalLines } = getScreenContent(section);
  const text = [title, ...lines].join("\n");
  const finalText = [title, ...(finalLines ?? lines)].join("\n");

  return (
    <div
      key={animate && ackTick > 0 ? `ack-${ackTick}` : "base"}
      className={`crt ${boot && animate ? "crt-boot" : ""} ${
        animate && ackTick > 0 ? "crt-ack" : ""
      }`}
    >
      <div className="crt-text">
        <TypedLines
          key={section}
          text={text}
          finalText={finalText}
          animate={animate}
          paused={paused}
          speed={speed}
        />
      </div>
      <div className="crt-sheen" />
    </div>
  );
}
