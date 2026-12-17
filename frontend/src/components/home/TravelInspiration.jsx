import { Link } from 'react-router-dom';
import { Sun, Umbrella, Compass } from 'lucide-react';

const INSPIRATIONS = [
  {
    season: 'December – April',
    title: 'South & West Coast + Hill Country',
    detail: 'Golden calm seas in Galle, Mirissa & Bentota paired with crisp hiking mornings in Ella.',
    link: '/destinations?province=Southern',
    icon: Sun,
  },
  {
    season: 'May – September',
    title: 'East Coast Reefs & Ancient Kingdoms',
    detail: 'Sunshine in Trincomalee, Nilaveli & Arugam Bay alongside cultural trails in Anuradhapura.',
    link: '/destinations?province=Eastern',
    icon: Umbrella,
  },
  {
    season: 'Year-Round',
    title: 'Kandy, Tea Trails & Rainforests',
    detail: 'Immerse yourself in Kandyan heritage, spice gardens in Matale, and Sinharaja biodiversity.',
    link: '/explore',
    icon: Compass,
  },
];

export default function TravelInspiration() {
  return (
    <section className="py-16">
      <div className="container-page">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-teal-700">
              Seasonal Planning
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-medium tracking-tight text-[#20392C] sm:text-4xl">
              Two Monsoons, Year-Round Paradise
            </h2>
          </div>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {INSPIRATIONS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                to={item.link}
                className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card transition hover:border-gold-400 hover:shadow-soft"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-gold-100 px-3 py-1 text-xs font-bold text-gold-700">
                    {item.season}
                  </span>
                  <Icon className="h-5 w-5 text-teal-700" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-forest-800">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-forest-600">{item.detail}</p>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
