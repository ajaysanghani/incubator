/**
 * The picture behind the name: an idea starts as a tangle, straightens as you work on it, and
 * leaves as two lines, income and impact.
 */
const W = 1200;
const MID = 130;
const SPLIT = 830;

function tangle(): string {
  const points: string[] = [];
  const steps = 420;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const radius = 112 * Math.pow(1 - t, 1.5);
    const angle = t * Math.PI * 27;
    const x = 125 + t * (SPLIT - 125) + radius * Math.cos(angle);
    const y = MID + radius * Math.sin(angle * 0.83 + 0.6);
    points.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return `M${points.join('L')}`;
}
const branch = (end: number) =>
  `M${SPLIT} ${MID}C${SPLIT + 110} ${MID} ${SPLIT + 110} ${end} ${SPLIT + 220} ${end}H${W}`;

export function UntangledLine() {
  const line = {
    fill: 'none',
    strokeWidth: 5,
    strokeLinecap: 'round' as const,
    pathLength: 1,
    className: 'i2ii-draw',
  };
  return (
    <div
      role="img"
      aria-label="A tangled line labelled idea straightens, then splits into two lines: income and impact."
      className="relative"
    >
      <svg viewBox={`0 0 ${W} 260`} className="block w-full" aria-hidden="true">
        <path d={tangle()} {...line} stroke="var(--color-brand)" />
        <path
          d={branch(60)}
          {...line}
          stroke="var(--color-marigold)"
          style={{ animationDelay: '2s', animationDuration: '0.7s' }}
        />
        <path
          d={branch(200)}
          {...line}
          stroke="var(--color-accent)"
          style={{ animationDelay: '2s', animationDuration: '0.7s' }}
        />
      </svg>
      <div aria-hidden="true" className="font-wide text-base font-semibold sm:text-2xl">
        <span className="absolute -top-3 left-0 sm:top-0">Idea</span>
        <span className="absolute right-0 bottom-[79%]">Income</span>
        <span className="absolute top-[80%] right-0">Impact</span>
      </div>
    </div>
  );
}
