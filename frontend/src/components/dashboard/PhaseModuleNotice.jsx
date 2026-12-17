import { Layers } from 'lucide-react';

export default function PhaseModuleNotice({ title, phase, description }) {
  return (
    <div className="rounded-2xl border border-sand-200 bg-white p-8 shadow-card">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-50 text-forest-700">
          <Layers className="h-5 w-5" />
        </div>
        <div>
          <span className="rounded-full bg-gold-100 px-2.5 py-0.5 text-[11px] font-bold text-gold-700">
            Scheduled for {phase}
          </span>
          <h2 className="mt-1 text-xl font-extrabold text-forest-800">{title}</h2>
        </div>
      </div>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-forest-600">{description}</p>
    </div>
  );
}
