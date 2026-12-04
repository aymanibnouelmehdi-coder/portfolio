import { useEffect, useState } from "react";
import { getScreenContent } from "./screenContent";
import type { SectionId } from "./workspaceStore";

function TypedLines({
  text,
  animate,
  paused,
}: {
  text: string;
  animate: boolean;
  paused: boolean;
}) {
  const total = text.length;
  const [count, setCount] = useState(animate ? 0 : total);

  useEffect(() => {
    if (!animate || paused || count >= total) return;
    const id = window.setInterval(() => {
      setCount((c) => Math.min(total, c + 1));
    }, 26);
    return () => window.clearInterval(id);
  }, [animate, paused, count, total]);

  const visible = text.slice(0, count).split("\n");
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
}: {
  section: SectionId;
  animate: boolean;
  paused: boolean;
  ackTick: number;
  boot: boolean;
}) {
  const { title, lines } = getScreenContent(section);
  const text = [title, ...lines].join("\n");

  return (
    <div
      key={animate && ackTick > 0 ? `ack-${ackTick}` : "base"}
      className={`crt ${boot && animate ? "crt-boot" : ""} ${
        animate && ackTick > 0 ? "crt-ack" : ""
      }`}
    >
      <div className="crt-text">
        <TypedLines key={section} text={text} animate={animate} paused={paused} />
      </div>
      <div className="crt-sheen" />
    </div>
  );
}
