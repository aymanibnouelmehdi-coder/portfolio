const tones = {
  teal: "bg-accent text-accent",
  amber: "bg-accent-2 text-accent-2",
  idle: "bg-faint text-faint",
} as const;

/** Small system status indicator. Colour is never the only signal: pair it with a text label. */
export function StatusDot({ tone = "teal", pulse = false }: { tone?: keyof typeof tones; pulse?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block h-1.5 w-1.5 shrink-0 rounded-full ${tones[tone]} ${pulse ? "status-dot" : ""}`}
    />
  );
}
