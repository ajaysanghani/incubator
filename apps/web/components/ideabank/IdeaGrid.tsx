import { FREE_IDEAS, VERTICALS } from '@/lib/ideabank/content';

const FREE = new Map(FREE_IDEAS.map((idea, i) => [idea.number, i]));
const CELLS = VERTICALS.flatMap((_, row) =>
  Array.from({ length: 20 }, (_, column) => column * 10 + row + 1),
);

const LEGEND = [
  ['bg-marigold', 'Ten free ideas'],
  ['bg-series-a/45', 'Series A'],
  ['bg-series-b/45', 'Series B'],
] as const;

/**
 * The whole bank at a glance: a row per vertical, a column per level, a square per idea. For
 * dark backgrounds. The squares are decoration; everything they show is also in the page's text.
 * `linked` makes the free squares jump to their idea, for the page that lists them.
 */
export function IdeaGrid({ linked = false }: { linked?: boolean }) {
  return (
    <figure className="text-white">
      <div className={linked ? 'lg:grid lg:grid-cols-[17rem_1fr] lg:gap-5' : undefined}>
        {linked && (
          <ul aria-hidden="true" className="hidden grid-rows-10 text-[0.95rem] lg:grid">
            {VERTICALS.map(([name]) => (
              <li key={name} className="flex items-center justify-end text-right leading-tight">
                {name}
              </li>
            ))}
          </ul>
        )}
        <div aria-hidden="true" className="grid grid-cols-20 gap-0.5 sm:gap-1">
          {CELLS.map((number) => {
            const free = FREE.get(number);
            const shape = 'aspect-square rounded-[2px] sm:rounded';
            if (free === undefined) {
              return (
                <span
                  key={number}
                  className={`${shape} ${number <= 100 ? 'bg-series-a/45' : 'bg-series-b/45'}`}
                />
              );
            }
            const lit = `${shape} idea-light bg-marigold`;
            const style = { animationDelay: `${300 + free * 110}ms` };
            return linked ? (
              <a
                key={number}
                href={`#idea-${number}`}
                tabIndex={-1}
                style={style}
                className={`${lit} flex items-center justify-center text-sm font-bold text-ink hover:bg-white`}
              >
                <span className="hidden sm:inline">{number}</span>
              </a>
            ) : (
              <span key={number} style={style} className={lit} />
            );
          })}
        </div>
        <p
          aria-hidden="true"
          className={`mt-2 flex justify-between text-[0.95rem] ${linked ? 'lg:col-start-2 lg:mt-0' : ''}`}
        >
          <span>Neighbourhood service</span>
          <span>Moonshot</span>
        </p>
      </div>
      <figcaption className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
        <span className="sr-only">
          200 ideas: ten verticals, each with an idea at twenty levels of difficulty.
        </span>
        {LEGEND.map(([color, label]) => (
          <span key={label} className="flex items-center gap-2">
            <span aria-hidden="true" className={`size-4 rounded ${color}`} />
            {label}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
