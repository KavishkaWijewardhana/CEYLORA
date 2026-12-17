import {
  LayoutDashboard,
  Users,
  Compass,
  Building2,
  UserCheck,
  MapPin,
  ClipboardCheck,
  ShieldCheck,
  CalendarCheck,
  Briefcase,
  MessageSquare,
  BarChart3,
  ScrollText,
  Settings,
} from 'lucide-react';
import DashboardShell from '../components/dashboard/DashboardShell';

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'User Management', icon: Users },
  { to: '/admin/tourists', label: 'Tourist Management', icon: Compass },
  { to: '/admin/hotels', label: 'Hotel Management', icon: Building2 },
  { to: '/admin/guides', label: 'Tour Guide Management', icon: UserCheck },
  { to: '/admin/destinations', label: 'Destination Management', icon: MapPin },
  { to: '/admin/hotel-approvals', label: 'Hotel Approvals', icon: ClipboardCheck },
  { to: '/admin/guide-approvals', label: 'Guide Approvals', icon: ShieldCheck },
  { to: '/admin/hotel-bookings', label: 'Hotel Bookings', icon: CalendarCheck },
  { to: '/admin/guide-bookings', label: 'Tour Guide Bookings', icon: Briefcase },
  { to: '/admin/reviews', label: 'Reviews & Feedback', icon: MessageSquare },
  { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
  { to: '/admin/activity-logs', label: 'Activity Logs', icon: ScrollText },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout() {
  return (
    <DashboardShell
      title="Ceylon Escape Admin Console"
      roleLabel="Super Admin"
      navItems={ADMIN_NAV}
    />
  );
}
