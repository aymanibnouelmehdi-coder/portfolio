/** Static stand-in when WebGL is unavailable or motion is reduced. */
export function SceneFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center" aria-hidden="true">
      <svg viewBox="0 0 280 280" className="h-56 w-56 sm:h-72 sm:w-72">
        <ellipse cx="140" cy="196" rx="62" ry="14" fill="none" stroke="currentColor" className="text-accent/40" strokeWidth="1" />
        <path
          d="M140 48 214 90v76L140 208 66 166V90L140 48Z"
          fill="none"
          stroke="currentColor"
          className="text-fg"
          strokeWidth="1.25"
        />
        <path
          d="M140 78 190 106v52L140 186 90 158v-52L140 78Z"
          fill="currentColor"
          className="text-accent/80"
        />
        <path
          d="M66 90 140 132 214 90"
          fill="none"
          stroke="currentColor"
          className="text-fg/50"
          strokeWidth="1"
        />
        <circle cx="214" cy="90" r="4" className="fill-accent-2" />
        <circle cx="66" cy="166" r="3.5" className="fill-fg/70" />
      </svg>
    </div>
  );
}
