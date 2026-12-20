import { STAGES } from '@/lib/i2ii/content';

/** A staircase on wide screens, a vertical path on narrow ones. Order carries meaning: it is a list. */
export function Journey() {
  return (
    <ol className="mt-12 lg:grid lg:grid-cols-7">
      {STAGES.map((stage, i) => (
        <li
          key={stage.name}
          style={{ '--rise': `${(STAGES.length - 1 - i) * 1.75}rem` } as React.CSSProperties}
          className="relative border-l-4 border-brand pb-8 pl-5 last:pb-0 lg:mt-[var(--rise)] lg:border-t-4 lg:border-l-0 lg:pt-4 lg:pr-4 lg:pb-0 lg:pl-0 lg:before:absolute lg:before:-top-1 lg:before:left-0 lg:before:h-8 lg:before:w-1 lg:before:bg-brand lg:first:before:hidden"
        >
          <div className="lg:pl-4">
            <h3 className="font-wide text-lg leading-tight font-bold hyphens-manual">
              <span className="text-brand">{i + 1}.</span>{' '}
              {stage.name === 'Institutionalise' ? <>Institution&shy;alise</> : stage.name}
            </h3>
            <p className="mt-2 text-base">{stage.what}</p>
            <p className="mt-2 text-[0.95rem] text-muted">Start here if {stage.start}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
