import { Compass } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Compass,
  title = 'No results found',
  description = 'Try adjusting your filters or search keywords to discover more options.',
  action = null,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-sand-300 bg-white px-6 py-14 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-50 text-forest-700">
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="mt-4 text-lg font-bold text-forest-800">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-forest-600">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
