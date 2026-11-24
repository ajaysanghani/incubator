export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Loading organizations"
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="h-40 animate-pulse rounded-xl bg-white ring-1 ring-line" />
      ))}
    </div>
  );
}
