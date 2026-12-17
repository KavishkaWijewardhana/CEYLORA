import { Link } from 'react-router-dom';
import { Compass, Building2, UserCheck, Heart } from 'lucide-react';
import useAuth from '../../hooks/useAuth';

export default function TouristDashboard() {
  const { user, roleSummary } = useAuth();

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-forest-800 to-teal-800 p-6 text-white shadow-soft sm:p-8">
        <p className="text-xs font-bold uppercase tracking-widest text-gold-300">
          Ayubowan, {user?.fullName}
        </p>
        <h2 className="mt-1.5 text-2xl font-extrabold sm:text-3xl">
          Your Sri Lankan Travel Hub
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-sand-200">
          Discover curated destinations across all provinces, book verified stays, and connect with
          licensed Sri Lankan tour guides.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            to="/destinations"
            className="rounded-xl bg-gold-500 px-4 py-2 text-xs font-bold text-forest-900 hover:bg-gold-400"
          >
            Explore Destinations
          </Link>
          <Link
            to="/hotels"
            className="rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20"
          >
            Browse Verified Hotels
          </Link>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'Hotel Bookings',
            value: roleSummary?.hotelBookingsCount ?? 0,
            icon: Building2,
            to: '/tourist/bookings',
          },
          {
            label: 'Guide Bookings',
            value: roleSummary?.guideBookingsCount ?? 0,
            icon: UserCheck,
            to: '/tourist/bookings',
          },
          {
            label: 'Saved Favourites',
            value: roleSummary?.favouritesCount ?? 0,
            icon: Heart,
            to: '/tourist/favourites',
          },
          {
            label: 'Country',
            value: user?.country || 'Sri Lanka',
            icon: Compass,
            to: '/tourist/profile',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className="rounded-2xl border border-sand-200 bg-white p-5 shadow-card transition hover:border-teal-600"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-forest-500">
                  {card.label}
                </span>
                <Icon className="h-5 w-5 text-teal-700" />
              </div>
              <p className="mt-3 text-2xl font-extrabold text-forest-800">{card.value}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
