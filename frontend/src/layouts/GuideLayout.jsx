import { LayoutDashboard, UserCheck, CalendarCheck, CalendarClock, UserCog } from 'lucide-react';
import DashboardShell from '../components/dashboard/DashboardShell';

const GUIDE_NAV = [
  { to: '/guide', label: 'Guide Overview', icon: LayoutDashboard, end: true },
  { to: '/guide/manage-profile', label: 'Guide Profile', icon: UserCheck },
  { to: '/guide/bookings', label: 'Tour Requests', icon: CalendarCheck },
  { to: '/guide/availability', label: 'Availability', icon: CalendarClock },
  { to: '/guide/account', label: 'Account Settings', icon: UserCog },
];

export default function GuideLayout() {
  return (
    <DashboardShell
      title="Tour Guide Portal"
      roleLabel="Tour Guide Partner"
      navItems={GUIDE_NAV}
    />
  );
}
