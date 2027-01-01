import Image from 'next/image';
import {
  APPLICANT_GETS,
  FAQ,
  PANEL_SIZE,
  TIMELINE,
  TIMELINE_MONTHS,
  type Cohort,
  type Fact,
  type Panelist,
} from '@/lib/venture-studio/content';

export const wrap = 'mx-auto w-full max-w-6xl px-4 sm:px-6';
export const h2 = 'font-wide text-3xl leading-tight font-bold text-balance sm:text-4xl';
const btn =
  'inline-flex min-h-11 items-center justify-center rounded-lg px-5 py-2.5 text-[1.05rem] font-semibold';

type Cta = { label: string; href: string | null };

/** A call to action. Until its form exists (href null) it shows as a quiet "opening soon" label. */
export function CtaButton({ cta, primary = false }: { cta: Cta; primary?: boolean }) {
  if (!cta.href) {
    return (
      <span
        className={`${btn} border-2 border-dashed border-line text-muted`}
        title="This form opens soon"
      >
        {cta.label}
        <span className="ml-2 text-sm font-medium">(opening soon)</span>
      </span>
    );
  }
  return (
    <a
      href={cta.href}
      className={`${btn} ${primary ? 'bg-(--c) text-white hover:opacity-90' : 'border-2 border-(--c) text-ink hover:bg-canvas'}`}
    >
      {cta.label}
    </a>
  );
}

export function CtaRow({ ctas }: { ctas: Cta[] }) {
  return (
    <div className="mt-7 flex flex-wrap gap-3">
      {ctas.map((cta, i) => (
        <CtaButton key={cta.label} cta={cta} primary={i === 0} />
      ))}
    </div>
  );
}

export function ExpertPhoto({
  panelist,
  color,
  size,
}: {
  panelist: Panelist;
  color: string;
  size: 'sm' | 'lg';
}) {
  const px = size === 'lg' ? 112 : 64;
  if (panelist.photo) {
    return (
      <Image
        src={panelist.photo}
        alt={panelist.name}
        width={px}
        height={px}
        className="shrink-0 rounded-full object-cover"
        style={{ width: px, height: px }}
      />
    );
  }
  return (
    <span
      role="img"
      aria-label={`${panelist.name}, photo to come`}
      className="font-wide flex shrink-0 items-center justify-center rounded-full font-bold"
      style={{
        width: px,
        height: px,
        fontSize: size === 'lg' ? 36 : 24,
        color,
        background: `color-mix(in srgb, ${color} 14%, white)`,
      }}
    >
      {panelist.initials}
    </span>
  );
}

/** Illustration: one panel table with equal seats, seen over a founder team. */
export function PanelStage({ title, panelists }: { title: string; panelists: Panelist[] }) {
  const seats = Array.from({ length: PANEL_SIZE }, (_, i) => panelists[i] ?? null);
  const open = seats.filter((p) => !p).length;
  const names = panelists.map((p) => p.name).join(', ');
  return (
    <svg
      viewBox="0 0 640 400"
      role="img"
      aria-label={`A panel table with ${PANEL_SIZE} equal seats, seen from behind a founder team. ${names ? `Seated: ${names}. ` : ''}Open seats: ${open}.`}
      className="block h-auto w-full rounded-2xl"
    >
      <rect width="640" height="400" fill="white" />
      <rect width="640" height="400" fill="var(--c)" opacity="0.1" />
      <rect y="288" width="640" height="112" fill="#e9eaee" />
      <rect x="70" y="30" width="500" height="40" rx="20" fill="white" />
      <text x="320" y="56" textAnchor="middle" fontSize="17" fontWeight="700" fill="#0f172a">
        {title}
      </text>
      {seats.map((p, i) => {
        const x = 144 + i * 88;
        if (!p) {
          return (
            <g key={x}>
              <rect
                x={x - 32}
                y="118"
                width="64"
                height="104"
                rx="14"
                fill="none"
                stroke="#64748b"
                strokeWidth="2"
                strokeDasharray="6 6"
              />
              <text x={x} y="180" textAnchor="middle" fontSize="30" fill="#64748b">
                +
              </text>
              <text x={x} y="104" textAnchor="middle" fontSize="13" fill="#475569">
                open seat
              </text>
            </g>
          );
        }
        const clip = `panel-face-${i}`;
        return (
          <g key={x}>
            <path d={`M${x - 40} 222 q0-34 40-34 q40 0 40 34z`} fill="var(--c)" />
            <circle cx={x} cy="152" r="34" fill="white" />
            {p.photo ? (
              <>
                <clipPath id={clip}>
                  <circle cx={x} cy="152" r="34" />
                </clipPath>
                <image
                  href={p.photo}
                  x={x - 34}
                  y="118"
                  width="68"
                  height="68"
                  clipPath={`url(#${clip})`}
                  preserveAspectRatio="xMidYMid slice"
                />
              </>
            ) : (
              <text
                x={x}
                y="161"
                textAnchor="middle"
                fontSize="25"
                fontWeight="800"
                fill="var(--c)"
              >
                {p.initials}
              </text>
            )}
            <circle cx={x} cy="152" r="34" fill="none" stroke="var(--c)" strokeWidth="4" />
            <text x={x} y="104" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">
              Panelist
            </text>
          </g>
        );
      })}
      <rect x="90" y="218" width="460" height="16" rx="5" fill="#0f172a" />
      <rect x="102" y="234" width="436" height="62" rx="4" fill="var(--c)" />
      <text x="320" y="271" textAnchor="middle" fontSize="15" fontWeight="600" fill="white">
        One table · {PANEL_SIZE} equal seats
      </text>
      <g fill="#0f172a">
        <circle cx="240" cy="342" r="22" />
        <path d="M196 400 q0-34 44-34 q44 0 44 34z" />
        <circle cx="320" cy="336" r="24" />
        <path d="M272 400 q0-38 48-38 q48 0 48 38z" />
        <circle cx="400" cy="342" r="22" />
        <path d="M356 400 q0-34 44-34 q44 0 44 34z" />
      </g>
      <text x="490" y="380" fontSize="15" fontWeight="600" fill="#0f172a">
        Founder team
      </text>
    </svg>
  );
}

/** Three sourced figures. On the coloured-canvas sections the cards are white. */
export function FactCards({ facts }: { facts: Fact[] }) {
  return (
    <ul className="mt-8 grid gap-5 md:grid-cols-3">
      {facts.map((f) => (
        <li key={f.stat} className="rounded-2xl bg-white p-6">
          <p className="font-wide text-4xl leading-none font-bold text-(--c) lg:text-[2.6rem]">
            {f.stat}
          </p>
          <p className="mt-3">{f.text}</p>
          <a href={f.url} className="mt-2 inline-block text-sm text-muted underline">
            Source: {f.source}
          </a>
        </li>
      ))}
    </ul>
  );
}

export function Timeline() {
  const pct = (months: number) => `${(months / TIMELINE_MONTHS.length) * 100}%`;
  return (
    <div className="mt-6">
      <div
        aria-hidden="true"
        className="grid grid-cols-6 border-b border-line pb-1.5 text-sm text-muted sm:ml-44"
      >
        {TIMELINE_MONTHS.map((m) => (
          <span key={m}>{m}</span>
        ))}
      </div>
      <ol>
        {TIMELINE.map((row) => (
          <li
            key={row.label}
            className="grid gap-2 border-b border-line py-3 sm:grid-cols-[11rem_minmax(0,1fr)] sm:items-center sm:gap-0"
          >
            <div>
              <span className="block font-semibold">{row.label}</span>
              <span className="text-sm text-muted">{row.when}</span>
            </div>
            <div
              aria-hidden="true"
              className="relative h-7"
              style={{
                background:
                  'repeating-linear-gradient(90deg,transparent 0 calc(100%/6 - 1px),#e2e8f0 calc(100%/6 - 1px) calc(100%/6))',
              }}
            >
              <span
                className={`absolute top-1 h-5 rounded-full ${row.label === 'Demo Day' ? 'bg-ink' : 'bg-(--c)'}`}
                style={
                  row.span
                    ? { left: pct(row.start), width: pct(row.span) }
                    : { left: pct(row.start), width: 20, outline: '3px solid white' }
                }
              />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function Tracks({ cohort }: { cohort?: Cohort }) {
  const tracks = [
    {
      tag: 'For ideas and early prototypes',
      name: 'Incubation',
      text: 'You have a problem worth solving and an idea or first version of the solution. The panel helps you test it with real users and shape a business around it.',
      have: 'An idea or early prototype',
      goal: 'Your first paying customers',
      example: cohort?.incubationExample,
    },
    {
      tag: 'For ventures with customers',
      name: 'Acceleration (Traction)',
      text: 'You already have customers or revenue. The panel helps you sharpen the model, open doors and grow with confidence.',
      have: 'Customers or revenue',
      goal: 'Growth and scale',
      example: cohort?.accelerationExample,
    },
  ];
  return (
    <div className="mt-8 grid gap-5 md:grid-cols-2">
      {tracks.map((t) => (
        <div key={t.name} className="rounded-2xl bg-white p-6">
          <span className="inline-block rounded-full bg-canvas px-3 py-1 text-sm font-semibold">
            {t.tag}
          </span>
          <h3 className="font-wide mt-3 text-2xl font-bold">{t.name}</h3>
          <p className="mt-2">{t.text}</p>
          <dl className="mt-4 grid grid-cols-[7.5rem_minmax(0,1fr)] gap-x-3 gap-y-1.5">
            <dt className="text-muted">You have</dt>
            <dd className="font-semibold">{t.have}</dd>
            <dt className="text-muted">Goal</dt>
            <dd className="font-semibold">{t.goal}</dd>
          </dl>
          {t.example && (
            <p className="mt-4 rounded-xl bg-canvas px-4 py-3 text-[0.95rem]">
              <b>Example:</b> {t.example}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

/** `stacked` keeps the three items in one column, for a narrow side panel. */
export function ApplicantGets({ stacked = false }: { stacked?: boolean }) {
  return (
    <ul className={stacked ? 'grid gap-2' : 'grid gap-3.5 md:grid-cols-3'}>
      {APPLICANT_GETS.map(([title, text]) => (
        <li key={title} className="rounded-xl bg-white p-4">
          <b className="font-wide block text-lg">{title}</b>
          {text}
        </li>
      ))}
    </ul>
  );
}

export function Faq() {
  return (
    <div className="mt-6">
      {FAQ.map(([q, a]) => (
        <details key={q} className="border-b border-line py-1">
          <summary className="min-h-11 cursor-pointer py-3 text-lg font-semibold">{q}</summary>
          <p className="max-w-prose pb-3 text-muted">{a}</p>
        </details>
      ))}
    </div>
  );
}
