import Link from 'next/link';
import { logout } from '@/app/admin/actions';
import type { Admin } from '@/lib/i2ii/admin-auth';

export const control =
  'mt-1 block min-h-10 w-full rounded-md border border-slate-500 bg-white px-2.5 text-sm';

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  });

export function AdminHeader({
  admin,
  current,
}: {
  admin: Admin;
  current: 'ideas' | 'purchases' | null;
}) {
  const tabs = [
    ['ideas', '/admin/i2ii', 'Ideas'],
    ['purchases', '/admin/i2ii/purchases', 'Guide purchases'],
  ] as const;
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-line">
      <nav aria-label="Dashboard">
        <ul className="flex gap-1">
          {tabs.map(([key, href, label]) => (
            <li key={key}>
              <Link
                href={href}
                aria-current={current === key ? 'page' : undefined}
                className="block border-b-4 border-transparent px-3 py-2 font-semibold aria-[current=page]:border-brand"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <form action={logout} className="flex items-center gap-3 pb-1 text-sm text-muted">
        <span>
          {admin.email} ({admin.role === 'admin' ? 'can edit' : 'view only'})
        </span>
        <button className="min-h-9 font-semibold text-brand underline">Sign out</button>
      </form>
    </div>
  );
}

export function FilterSelect({
  name,
  label,
  options,
  value,
}: {
  name: string;
  label: string;
  options: readonly (string | readonly [string, string])[];
  value: string | undefined;
}) {
  return (
    <label className="text-sm font-medium">
      {label}
      <select name={name} defaultValue={value ?? ''} className={control}>
        <option value="">Any</option>
        {options.map((option) => {
          const [key, text] = typeof option === 'string' ? [option, option] : option;
          return (
            <option key={key} value={key}>
              {text}
            </option>
          );
        })}
      </select>
    </label>
  );
}

/** Rebuilds the query string from validated filters only. */
export function queryString(filters: Record<string, unknown>, page?: number): string {
  const out = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (key !== 'page' && typeof value === 'string') out.set(key, value);
  }
  if (page && page > 1) out.set('page', String(page));
  const text = out.toString();
  return text && `?${text}`;
}

export function Pager({
  path,
  filters,
  page,
  total,
  size,
}: {
  path: string;
  filters: Record<string, unknown>;
  page: number;
  total: number;
  size: number;
}) {
  const last = Math.max(1, Math.ceil(total / size));
  const link = 'font-semibold text-brand underline';
  return (
    <nav aria-label="Pages" className="mt-4 flex items-center gap-4 text-sm">
      {page > 1 && (
        <Link href={`${path}${queryString(filters, page - 1)}`} className={link}>
          Previous
        </Link>
      )}
      <span>
        Page {page} of {last}
      </span>
      {page < last && (
        <Link href={`${path}${queryString(filters, page + 1)}`} className={link}>
          Next
        </Link>
      )}
    </nav>
  );
}
