import { lazy } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Building2,
  UserCheck,
  MapPin,
  CalendarCheck,
  ClipboardCheck,
  CheckCircle2,
  DollarSign,
} from 'lucide-react';
import useLazyQuery from '../../hooks/useLazyQuery';
import { prefetchRoute } from '../../utils/prefetch';
import LazySection from '../../components/common/LazySection';
import { DashboardSkeleton } from '../../components/common/Loader';
import { formatUSD } from '../../utils/formatters';

const AdminAnalyticsCharts = lazy(() =>
  import('../../components/dashboard/AdminAnalyticsCharts')
);

const selectAdminDashboard = (res) => res?.data || null;

export default function AdminDashboard() {
  const { data, loading } = useLazyQuery('/admin/dashboard', {}, { select: selectAdminDashboard });

  if (loading && !data) return <DashboardSkeleton />;

  const overview = data?.overview || {};
  const charts = data?.charts || {};

  const kpiCards = [
    { label: 'Total Tourists', value: overview.totalTourists ?? 0, icon: Users, to: '/admin/tourists' },
    { label: 'Total Hotels', value: overview.totalHotels ?? 0, icon: Building2, to: '/admin/hotels' },
    { label: 'Total Tour Guides', value: overview.totalGuides ?? 0, icon: UserCheck, to: '/admin/guides' },
    { label: 'Destinations', value: overview.totalDestinations ?? 0, icon: MapPin, to: '/admin/destinations' },
    { label: 'Total Bookings', value: overview.totalBookings ?? 0, icon: CalendarCheck, to: '/admin/hotel-bookings' },
    { label: 'Pending Approvals', value: overview.pendingApprovals ?? 0, icon: ClipboardCheck, to: '/admin/hotel-approvals' },
    { label: 'Confirmed Bookings', value: overview.confirmedBookings ?? 0, icon: CheckCircle2, to: '/admin/hotel-bookings' },
    { label: 'Total Booking Value', value: formatUSD(overview.totalBookingValue ?? 0), icon: DollarSign, to: '/admin/reports' },
  ];

  return (
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              onMouseEnter={() => prefetchRoute(card.to)}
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

      {/* Lazy-loaded Charts Grid (Recharts bundle only fetched when rendered) */}
      <LazySection
        minHeight="360px"
        fallback={
          <div className="grid gap-6 lg:grid-cols-2 animate-pulse">
            <div className="h-80 rounded-2xl border border-sand-200 bg-white shadow-card" />
            <div className="h-80 rounded-2xl border border-sand-200 bg-white shadow-card" />
          </div>
        }
      >
        <AdminAnalyticsCharts charts={charts} />
      </LazySection>
    </div>
  );
}
