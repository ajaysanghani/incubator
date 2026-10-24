'use client';

export default function DirectoryError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="rounded-xl border border-line bg-white p-10 text-center">
      <h2 className="font-semibold">The directory is temporarily unavailable</h2>
      <p className="mt-2 text-sm text-muted">Please try again in a moment.</p>
      <button
        type="button"
        onClick={reset}
        className="mt-4 min-h-11 rounded-lg bg-brand px-5 py-2 text-sm font-semibold text-white"
      >
        Try again
      </button>
    </div>
  );
}
