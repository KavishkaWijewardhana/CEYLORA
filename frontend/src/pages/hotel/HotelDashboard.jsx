import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, BedDouble, ShieldCheck, Star, ArrowRight } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { hotelService } from '../../services/hotelService';
import StatusBadge from '../../components/common/StatusBadge';

export default function HotelDashboard() {
  const { user } = useAuth();
  const [hotelData, setHotelData] = useState({ hotel: null, rooms: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    hotelService
      .getMyHotel()
      .then((data) => {
        if (active) setHotelData({ hotel: data?.hotel || null, rooms: data?.rooms || [] });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const { hotel, rooms } = hotelData;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card sm:p-8">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-700">
          Hotel Partner Portal
        </p>
        <h2 className="mt-1.5 text-2xl font-extrabold text-forest-800">
          Welcome, {user?.fullName}
        </h2>
        <p className="mt-2 text-sm text-forest-600">
          Manage your property profile, room inventory, and incoming reservation requests. Only
          admin-approved hotels appear to tourists.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-sand-200 bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-forest-500">
              Property
            </span>
            <Building2 className="h-5 w-5 text-teal-700" />
          </div>
          <p className="mt-3 truncate text-lg font-extrabold text-forest-800">
            {loading ? '...' : hotel?.name || 'Not Created'}
          </p>
        </div>

        <div className="rounded-2xl border border-sand-200 bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-forest-500">
              Approval Status
            </span>
            <ShieldCheck className="h-5 w-5 text-teal-700" />
          </div>
          <div className="mt-3">
            <StatusBadge status={hotel?.approvalStatus || 'pending'} />
          </div>
        </div>

        <div className="rounded-2xl border border-sand-200 bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-forest-500">
              Room Types
            </span>
            <BedDouble className="h-5 w-5 text-teal-700" />
          </div>
          <p className="mt-3 text-2xl font-extrabold text-forest-800">{rooms.length}</p>
        </div>

        <div className="rounded-2xl border border-sand-200 bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-forest-500">
              Guest Rating
            </span>
            <Star className="h-5 w-5 text-gold-500" />
          </div>
          <p className="mt-3 text-lg font-extrabold text-forest-800">
            {hotel?.averageRating ? `${hotel.averageRating.toFixed(1)} (${hotel.reviewCount})` : 'New'}
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Link
          to="/hotel/manage"
          className="flex items-center justify-between rounded-2xl border border-sand-200 bg-white p-5 shadow-card transition hover:border-teal-600"
        >
          <div>
            <h3 className="text-base font-bold text-forest-800">
              {hotel ? 'Edit Hotel Listing & Photos' : 'Submit Hotel Profile for Approval'}
            </h3>
            <p className="mt-1 text-xs text-forest-600">
              Update property description, facilities, location, and Cloudinary photos.
            </p>
          </div>
          <ArrowRight className="h-5 w-5 text-teal-700" />
        </Link>

        <Link
          to="/hotel/rooms"
          className="flex items-center justify-between rounded-2xl border border-sand-200 bg-white p-5 shadow-card transition hover:border-teal-600"
        >
          <div>
            <h3 className="text-base font-bold text-forest-800">Manage Room Types & Rates</h3>
            <p className="mt-1 text-xs text-forest-600">
              Configure nightly rates, room counts, and guest capacity.
            </p>
          </div>
          <ArrowRight className="h-5 w-5 text-teal-700" />
        </Link>

        <Link
          to="/hotel/bookings"
          className="flex items-center justify-between rounded-2xl border border-sand-200 bg-white p-5 shadow-card transition hover:border-teal-600"
        >
          <div>
            <h3 className="text-base font-bold text-forest-800">Manage Guest Reservations</h3>
            <p className="mt-1 text-xs text-forest-600">
              Confirm or reject incoming hotel bookings and mark completed stays.
            </p>
          </div>
          <ArrowRight className="h-5 w-5 text-teal-700" />
        </Link>
      </div>
    </div>
  );
}
