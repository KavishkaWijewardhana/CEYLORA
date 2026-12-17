import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, ShieldCheck, Star, UserCheck, ArrowRight } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { guideService } from '../../services/guideService';
import StatusBadge from '../../components/common/StatusBadge';
import { formatUSD } from '../../utils/formatters';

export default function GuideDashboard() {
  const { user } = useAuth();
  const [guide, setGuide] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    guideService
      .getMyProfile()
      .then((res) => {
        if (active) setGuide(res?.guide || null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card sm:p-8">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-700">
          Tour Guide Partner Portal
        </p>
        <h2 className="mt-1.5 text-2xl font-extrabold text-forest-800">
          Welcome, {user?.fullName}
        </h2>
        <p className="mt-2 text-sm text-forest-600">
          Manage your professional profile, languages, rates, and calendar availability. Profiles
          become visible to tourists only after administrator verification.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-sand-200 bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-forest-500">
              Guide Profile
            </span>
            <UserCheck className="h-5 w-5 text-teal-700" />
          </div>
          <p className="mt-3 truncate text-lg font-extrabold text-forest-800">
            {loading ? '...' : guide?.fullName || 'Not Created'}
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
            <StatusBadge status={guide?.approvalStatus || 'pending'} />
          </div>
        </div>

        <div className="rounded-2xl border border-sand-200 bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-forest-500">
              Daily Rate
            </span>
            <Award className="h-5 w-5 text-teal-700" />
          </div>
          <p className="mt-3 text-xl font-extrabold text-forest-800">
            {guide?.pricing?.dailyRate ? `${formatUSD(guide.pricing.dailyRate)}/day` : '—'}
          </p>
        </div>

        <div className="rounded-2xl border border-sand-200 bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-forest-500">
              Rating
            </span>
            <Star className="h-5 w-5 text-gold-500" />
          </div>
          <p className="mt-3 text-lg font-extrabold text-forest-800">
            {guide?.averageRating ? `${guide.averageRating.toFixed(1)} (${guide.reviewCount})` : 'New'}
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Link
          to="/guide/manage-profile"
          className="flex items-center justify-between rounded-2xl border border-sand-200 bg-white p-5 shadow-card transition hover:border-teal-600"
        >
          <div>
            <h3 className="text-base font-bold text-forest-800">
              {guide ? 'Update Guide Profile' : 'Submit Guide Profile for Approval'}
            </h3>
            <p className="mt-1 text-xs text-forest-600">
              Configure biography, certifications, spoken languages, and Sri Lankan regions.
            </p>
          </div>
          <ArrowRight className="h-5 w-5 text-teal-700" />
        </Link>

        <Link
          to="/guide/bookings"
          className="flex items-center justify-between rounded-2xl border border-sand-200 bg-white p-5 shadow-card transition hover:border-teal-600"
        >
          <div>
            <h3 className="text-base font-bold text-forest-800">Review Tour Requests</h3>
            <p className="mt-1 text-xs text-forest-600">
              Accept or reject tourist bookings and track upcoming guided tours.
            </p>
          </div>
          <ArrowRight className="h-5 w-5 text-teal-700" />
        </Link>

        <Link
          to="/guide/availability"
          className="flex items-center justify-between rounded-2xl border border-sand-200 bg-white p-5 shadow-card transition hover:border-teal-600"
        >
          <div>
            <h3 className="text-base font-bold text-forest-800">Manage Availability Calendar</h3>
            <p className="mt-1 text-xs text-forest-600">
              Toggle active status or block dates when you are unavailable.
            </p>
          </div>
          <ArrowRight className="h-5 w-5 text-teal-700" />
        </Link>
      </div>
    </div>
  );
}
