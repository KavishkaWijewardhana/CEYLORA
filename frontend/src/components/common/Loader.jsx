export function CardSkeleton({ count = 6 }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-card animate-pulse"
        >
          <div className="h-52 w-full bg-sand-200" />
          <div className="space-y-3 p-5">
            <div className="h-3 w-24 rounded bg-sand-200" />
            <div className="h-5 w-3/4 rounded bg-sand-200" />
            <div className="h-3 w-full rounded bg-sand-100" />
            <div className="h-3 w-2/3 rounded bg-sand-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="container-page py-10 animate-pulse">
      <div className="h-7 w-40 rounded bg-sand-200" />
      <div className="mt-4 h-10 w-2/3 rounded bg-sand-200" />
      <div className="mt-6 h-[400px] w-full rounded-3xl bg-sand-200" />
      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="h-5 w-full rounded bg-sand-200" />
          <div className="h-5 w-5/6 rounded bg-sand-200" />
          <div className="h-5 w-4/6 rounded bg-sand-100" />
        </div>
        <div className="h-64 rounded-2xl bg-sand-200" />
      </div>
    </div>
  );
}

export default function Loader({ label = 'Loading Ceylon Escape...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-sand-300 border-t-forest-700" />
      <p className="mt-3 text-sm font-medium text-forest-600">{label}</p>
    </div>
  );
}
