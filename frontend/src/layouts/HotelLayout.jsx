import { LayoutDashboard, Building2, BedDouble, CalendarCheck, UserCog } from 'lucide-react';
import DashboardShell from '../components/dashboard/DashboardShell';

const HOTEL_NAV = [
  { to: '/hotel', label: 'Hotel Overview', icon: LayoutDashboard, end: true },
  { to: '/hotel/manage', label: 'Manage Hotel', icon: Building2 },
  { to: '/hotel/rooms', label: 'Manage Rooms', icon: BedDouble },
  { to: '/hotel/bookings', label: 'Reservations', icon: CalendarCheck },
  { to: '/hotel/profile', label: 'Account Profile', icon: UserCog },
];

export default function HotelLayout() {
  return (
    <DashboardShell
      title="Hotel Partner Portal"
      roleLabel="Hotel Owner"
      navItems={HOTEL_NAV}
    />
  );
}
