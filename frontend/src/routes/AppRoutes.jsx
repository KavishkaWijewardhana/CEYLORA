import { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';
import TouristLayout from '../layouts/TouristLayout';
import HotelLayout from '../layouts/HotelLayout';
import GuideLayout from '../layouts/GuideLayout';
import AdminLayout from '../layouts/AdminLayout';
import ProtectedRoute from './ProtectedRoute';
import RoleBasedRoute from './RoleBasedRoute';
import Loader from '../components/common/Loader';

// Public Pages (lazy-loaded for optimal initial bundle size)
const Home = lazy(() => import('../pages/public/Home'));
const Explore = lazy(() => import('../pages/public/Explore'));
const Destinations = lazy(() => import('../pages/public/Destinations'));
const DestinationDetails = lazy(() => import('../pages/public/DestinationDetails'));
const Hotels = lazy(() => import('../pages/public/Hotels'));
const HotelDetails = lazy(() => import('../pages/public/HotelDetails'));
const Guides = lazy(() => import('../pages/public/Guides'));
const GuideDetails = lazy(() => import('../pages/public/GuideDetails'));
const About = lazy(() => import('../pages/public/About'));
const Contact = lazy(() => import('../pages/public/Contact'));
const PrivacyPolicy = lazy(() => import('../pages/public/PrivacyPolicy'));
const TermsConditions = lazy(() => import('../pages/public/TermsConditions'));
const NotFound = lazy(() => import('../pages/public/NotFound'));

// Auth Pages
const Login = lazy(() => import('../pages/auth/Login'));
const Register = lazy(() => import('../pages/auth/Register'));
const ForgotPassword = lazy(() => import('../pages/auth/ForgotPassword'));

// Tourist Pages
const TouristDashboard = lazy(() => import('../pages/tourist/TouristDashboard'));
const MyBookings = lazy(() => import('../pages/tourist/MyBookings'));
const MyFavourites = lazy(() => import('../pages/tourist/MyFavourites'));
const Profile = lazy(() => import('../pages/tourist/Profile'));

// Hotel Partner Pages
const HotelDashboard = lazy(() => import('../pages/hotel/HotelDashboard'));
const ManageHotel = lazy(() => import('../pages/hotel/ManageHotel'));
const ManageRooms = lazy(() => import('../pages/hotel/ManageRooms'));
const HotelBookings = lazy(() => import('../pages/hotel/HotelBookings'));
const HotelProfile = lazy(() => import('../pages/hotel/HotelProfile'));

// Tour Guide Partner Pages
const GuideDashboard = lazy(() => import('../pages/guide/GuideDashboard'));
const ManageProfile = lazy(() => import('../pages/guide/ManageProfile'));
const GuideBookings = lazy(() => import('../pages/guide/GuideBookings'));
const Availability = lazy(() => import('../pages/guide/Availability'));

// Admin Pages
const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard'));
const ManageUsers = lazy(() => import('../pages/admin/ManageUsers'));
const ManageHotels = lazy(() => import('../pages/admin/ManageHotels'));
const ManageGuides = lazy(() => import('../pages/admin/ManageGuides'));
const ManageDestinations = lazy(() => import('../pages/admin/ManageDestinations'));
const HotelApprovals = lazy(() => import('../pages/admin/HotelApprovals'));
const GuideApprovals = lazy(() => import('../pages/admin/GuideApprovals'));
const ManageBookings = lazy(() => import('../pages/admin/ManageBookings'));
const ManageReviews = lazy(() => import('../pages/admin/ManageReviews'));
const Reports = lazy(() => import('../pages/admin/Reports'));
const ActivityLogs = lazy(() => import('../pages/admin/ActivityLogs'));

const AccountProfileForm = lazy(() => import('../components/dashboard/AccountProfileForm'));

export default function AppRoutes() {
  return (
    <Suspense fallback={<Loader label="Loading Ceylon Escape..." />}>
      <Routes>
        {/* Public Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/destinations" element={<Destinations />} />
          <Route path="/destinations/:id" element={<DestinationDetails />} />
          <Route path="/hotels" element={<Hotels />} />
          <Route path="/hotels/:id" element={<HotelDetails />} />
          <Route path="/guides" element={<Guides />} />
          <Route path="/guides/:id" element={<GuideDetails />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms-and-conditions" element={<TermsConditions />} />

          {/* Auth Entry Points */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Authenticated & Role-Protected Portals */}
        <Route element={<ProtectedRoute />}>
          {/* Tourist Portal */}
          <Route element={<RoleBasedRoute allowedRoles={['tourist']} />}>
            <Route path="/tourist" element={<TouristLayout />}>
              <Route index element={<TouristDashboard />} />
              <Route path="bookings" element={<MyBookings />} />
              <Route path="favourites" element={<MyFavourites />} />
              <Route path="profile" element={<Profile />} />
            </Route>
          </Route>

          {/* Hotel Owner Portal */}
          <Route element={<RoleBasedRoute allowedRoles={['hotel']} />}>
            <Route path="/hotel" element={<HotelLayout />}>
              <Route index element={<HotelDashboard />} />
              <Route path="manage" element={<ManageHotel />} />
              <Route path="rooms" element={<ManageRooms />} />
              <Route path="bookings" element={<HotelBookings />} />
              <Route path="profile" element={<HotelProfile />} />
            </Route>
          </Route>

          {/* Tour Guide Portal */}
          <Route element={<RoleBasedRoute allowedRoles={['guide']} />}>
            <Route path="/guide" element={<GuideLayout />}>
              <Route index element={<GuideDashboard />} />
              <Route path="manage-profile" element={<ManageProfile />} />
              <Route path="bookings" element={<GuideBookings />} />
              <Route path="availability" element={<Availability />} />
              <Route path="account" element={<AccountProfileForm />} />
            </Route>
          </Route>

          {/* Super Admin Portal */}
          <Route element={<RoleBasedRoute allowedRoles={['admin']} />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route
                path="users"
                element={<ManageUsers defaultRoleFilter="all" title="User Management" />}
              />
              <Route
                path="tourists"
                element={<ManageUsers defaultRoleFilter="tourist" title="Tourist Management" />}
              />
              <Route path="hotels" element={<ManageHotels />} />
              <Route path="guides" element={<ManageGuides />} />
              <Route path="destinations" element={<ManageDestinations />} />
              <Route path="hotel-approvals" element={<HotelApprovals />} />
              <Route path="guide-approvals" element={<GuideApprovals />} />
              <Route path="hotel-bookings" element={<ManageBookings defaultType="hotel" />} />
              <Route path="guide-bookings" element={<ManageBookings defaultType="guide" />} />
              <Route path="reviews" element={<ManageReviews />} />
              <Route path="reports" element={<Reports />} />
              <Route path="activity-logs" element={<ActivityLogs />} />
              <Route path="settings" element={<AccountProfileForm />} />
            </Route>
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}
