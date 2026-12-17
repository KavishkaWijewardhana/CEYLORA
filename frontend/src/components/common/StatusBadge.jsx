const STATUS_STYLES = {
  approved: 'bg-teal-50 text-teal-800 border-teal-200',
  confirmed: 'bg-teal-50 text-teal-800 border-teal-200',
  accepted: 'bg-teal-50 text-teal-800 border-teal-200',
  active: 'bg-teal-50 text-teal-800 border-teal-200',
  completed: 'bg-forest-100 text-forest-800 border-forest-200',
  published: 'bg-teal-50 text-teal-800 border-teal-200',
  pending: 'bg-gold-100 text-gold-700 border-gold-300',
  flagged: 'bg-amber-50 text-amber-700 border-amber-200',
  rejected: 'bg-red-50 text-red-700 border-red-200',
  cancelled: 'bg-sand-200 text-forest-700 border-sand-300',
  suspended: 'bg-red-50 text-red-700 border-red-200',
  hidden: 'bg-sand-200 text-forest-600 border-sand-300',
};

export default function StatusBadge({ status = 'pending' }) {
  const key = String(status).toLowerCase();
  const style = STATUS_STYLES[key] || STATUS_STYLES.pending;

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold capitalize ${style}`}
    >
      {status}
    </span>
  );
}
