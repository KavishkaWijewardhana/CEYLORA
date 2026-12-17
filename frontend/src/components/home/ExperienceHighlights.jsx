import { Link } from 'react-router-dom';
import { Mountain, Waves, Landmark, Binoculars } from 'lucide-react';

const EXPERIENCES = [
  {
    title: 'Ancient Kingdoms & UNESCO Heritage',
    description: 'Walk 5th-century Sigiriya frescoes, Anuradhapura stupas, and Galle’s Dutch ramparts.',
    category: 'Heritage',
    icon: Landmark,
  },
  {
    title: 'Misty Tea Hills & Scenic Railways',
    description: 'Ride above emerald plantations from Kandy to Ella and trek Horton Plains at dawn.',
    category: 'Hill Country',
    icon: Mountain,
  },
  {
    title: 'Golden Bays & Whale Watching',
    description: 'Surf Weligama & Arugam Bay or sail out from Mirissa to spot blue whales.',
    category: 'Beach',
    icon: Waves,
  },
  {
    title: 'Rainforests & Endemic Wildlife',
    description: 'Explore UNESCO Sinharaja canopies and spot wild elephant gatherings in the dry zone.',
    category: 'Wildlife',
    icon: Binoculars,
  },
];

export default function ExperienceHighlights() {
  return (
    <section className="py-16">
      <div className="container-page">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-700">
            Curated Experiences
          </p>
          <h2 className="mt-1.5 font-serif text-3xl font-medium tracking-tight text-[#20392C] sm:text-4xl">
            Popular Travel Experiences
          </h2>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {EXPERIENCES.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                to={`/destinations?category=${encodeURIComponent(item.category)}`}
                className="group rounded-2xl border border-[#D9D3C4] bg-white p-6 shadow-card transition hover:-translate-y-1 hover:border-[#20392C]/40 hover:shadow-soft"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F7F4EB] text-[#20392C] transition group-hover:bg-[#20392C] group-hover:text-[#C9B580]">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-[#20392C]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#20392C]/75">{item.description}</p>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
