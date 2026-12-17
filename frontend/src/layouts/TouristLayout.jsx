import { LayoutDashboard, CalendarCheck, Heart, UserCog } from 'lucide-react';
import DashboardShell from '../components/dashboard/DashboardShell';

const TOURIST_NAV = [
  { to: '/tourist', label: 'Travel Overview', icon: LayoutDashboard, end: true },
  { to: '/tourist/bookings', label: 'My Bookings', icon: CalendarCheck },
  { to: '/tourist/favourites', label: 'My Favourites', icon: Heart },
  { to: '/tourist/profile', label: 'My Profile', icon: UserCog },
];

export default function TouristLayout() {
  return (
    <DashboardShell
      title="Tourist Travel Portal"
      roleLabel="Traveler Account"
      navItems={TOURIST_NAV}
    />
  );
}
