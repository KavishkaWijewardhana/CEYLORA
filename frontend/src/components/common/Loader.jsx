export function CardSkeleton({ count = 6, columns = 3 }) {
  const gridClass =
    columns === 4
      ? 'grid gap-6 sm:grid-cols-2 lg:grid-cols-4'
      : 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <div className={gridClass}>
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

export function SectionSkeleton({ cards = 4, columns = 4 }) {
  return (
    <section className="py-16">
      <div className="container-page animate-pulse">
        <div className="h-3 w-28 rounded bg-sand-200" />
        <div className="mt-2 h-8 w-72 rounded bg-sand-200" />
        <div className="mt-8">
          <CardSkeleton count={cards} columns={columns} />
        </div>
      </div>
    </section>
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

export function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="h-28 rounded-2xl border border-sand-200 bg-white p-5 shadow-card"
          >
            <div className="h-3 w-24 rounded bg-sand-200" />
            <div className="mt-4 h-7 w-20 rounded bg-sand-200" />
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-72 rounded-2xl border border-sand-200 bg-white shadow-card" />
        <div className="h-72 rounded-2xl border border-sand-200 bg-white shadow-card" />
      </div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="container-page py-12 animate-pulse">
      <div className="h-3 w-32 rounded bg-sand-200" />
      <div className="mt-3 h-9 w-80 max-w-full rounded bg-sand-200" />
      <div className="mt-3 h-4 w-96 max-w-full rounded bg-sand-100" />
      <div className="mt-8">
        <CardSkeleton count={6} />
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
