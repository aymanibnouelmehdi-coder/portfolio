import { useEffect, useState } from "react";

const SETTLE_MS = 600;

/**
 * The terminal's typing logic, shared by the 2D screen and the 3D one so the two
 * never drift apart: characters appear one by one, then, a beat after the end,
 * the text becomes its final form (e.g. "LOADING..." turns into "LOADED").
 * Returns the lines to show right now.
 */
export function useTypedLines({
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
}): string[] {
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
  return (showFinal ? finalText : text.slice(0, count)).split("\n");
}
