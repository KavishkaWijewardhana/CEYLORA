import { Link } from 'react-router-dom';
import { ShieldCheck, Compass, HeartHandshake, Globe2 } from 'lucide-react';

export default function About() {
  return (
    <div className="pb-16">
      <section className="bg-forest-800 py-16 text-white">
        <div className="container-page max-w-4xl">
          <p className="text-xs font-bold uppercase tracking-widest text-gold-300">
            Our Mission
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Connecting Travelers With Authentic Sri Lanka
          </h1>
          <p className="mt-4 text-base leading-relaxed text-sand-200">
            Ceylon Escape was architected to bring transparency, verified hospitality, and licensed
            local expertise into one unified Sri Lankan tourism platform—empowering independent
            hoteliers, certified guides, and curious travelers from around the world.
          </p>
        </div>
      </section>

      <section className="container-page mt-12">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Compass,
              title: 'All 9 Provinces',
              body: 'Curated coverage from Jaffna and Delft Island in the north to Galle, Mirissa, and Sinharaja in the south.',
            },
            {
              icon: ShieldCheck,
              title: 'Verified Quality',
              body: 'Every hotel listing and tour guide profile undergoes manual admin approval before going live.',
            },
            {
              icon: HeartHandshake,
              title: 'Community First',
              body: 'Designed to connect travelers directly with Sri Lankan boutique stays and licensed local guides.',
            },
            {
              icon: Globe2,
              title: 'Built for Modern Travel',
              body: 'Real-time room inventory checks, multilingual guide discovery, and transparent pricing.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card">
                <Icon className="h-7 w-7 text-teal-700" />
                <h2 className="mt-4 text-lg font-bold text-forest-800">{item.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-forest-600">{item.body}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-6 rounded-3xl border border-sand-200 bg-ivory-200 p-8 sm:flex-row">
          <div>
            <h2 className="text-2xl font-extrabold text-forest-800">
              Ready to Start Your Island Journey?
            </h2>
            <p className="mt-1 text-sm text-forest-600">
              Explore destinations, compare verified stays, or connect with our travel desk.
            </p>
          </div>
          <div className="flex gap-3">
            <Link to="/destinations" className="btn-primary">
              Explore Destinations
            </Link>
            <Link to="/contact" className="btn-secondary">
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
