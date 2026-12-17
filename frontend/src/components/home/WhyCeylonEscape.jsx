import { ShieldCheck, Building2, UserCheck, CalendarCheck2 } from 'lucide-react';

const PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Admin-Verified Partners Only',
    text: 'Every hotel and tour guide passes manual platform verification before appearing in public listings.',
  },
  {
    icon: Building2,
    title: 'Direct Sri Lankan Hospitality',
    text: 'Discover boutique villas, eco-lodges, and heritage manors with real-time room inventory.',
  },
  {
    icon: UserCheck,
    title: 'Licensed Local Storytellers',
    text: 'Filter certified guides by language, specialty, and region for authentic cultural immersion.',
  },
  {
    icon: CalendarCheck2,
    title: 'Transparent Reservations',
    text: 'Clear cancellation policies, no hidden surcharges, and dedicated travel desk support.',
  },
];

export default function WhyCeylonEscape() {
  return (
    <section className="bg-[#151F19] py-16 text-[#F7F4EB]">
      <div className="container-page">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-[#C9B580]">
            Our Standard
          </p>
          <h2 className="mt-1.5 font-serif text-3xl font-medium tracking-tight text-[#FFFFFF] sm:text-4xl">
            Why Travel With Ceylon Escape?
          </h2>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-2xl border border-[#C9B580]/20 bg-[#20392C]/65 p-6 backdrop-blur-sm"
              >
                <Icon className="h-7 w-7 text-[#C9B580]" />
                <h3 className="mt-4 text-base font-bold text-[#FFFFFF]">{pillar.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#D9D3C4]">{pillar.text}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
