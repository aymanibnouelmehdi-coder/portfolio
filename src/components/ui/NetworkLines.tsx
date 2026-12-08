/**
 * Delicate network lines behind the hero: a few nodes joined by hairlines.
 * Purely decorative and static (no animation, no layout cost).
 */
const nodes: [number, number][] = [
  [40, 60], [160, 30], [290, 90], [410, 40], [520, 110], [610, 60],
  [90, 170], [230, 190], [360, 150], [480, 210], [590, 180],
];
const links: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [0, 6], [1, 7], [2, 7], [2, 8], [3, 8],
  [4, 9], [5, 10], [6, 7], [7, 8], [8, 9], [9, 10], [4, 10],
];

export function NetworkLines({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 640 240"
      className={className}
      fill="none"
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMid slice"
    >
      <g stroke="currentColor" strokeWidth="1" opacity="0.5">
        {links.map(([a, b]) => (
          <line key={`${a}-${b}`} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} />
        ))}
      </g>
      <g fill="var(--navy)" stroke="currentColor" strokeWidth="1.2">
        {nodes.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 4 === 0 ? 3.5 : 2.5} />
        ))}
      </g>
    </svg>
  );
}
