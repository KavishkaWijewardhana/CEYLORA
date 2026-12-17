import { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';
import ProtectedRoute from './ProtectedRoute';
import RoleBasedRoute from './RoleBasedRoute';
import { PageSkeleton } from '../components/common/Loader';
import { routeLoaders } from '../utils/prefetch';

// Lazy-loaded role portal layouts (reduces public visitor initial JS bundle)
const TouristLayout = lazy(routeLoaders.touristLayout);
const HotelLayout = lazy(routeLoaders.hotelLayout);
const GuideLayout = lazy(routeLoaders.guideLayout);
const AdminLayout = lazy(routeLoaders.adminLayout);

// Public Pages (lazy-loaded & hover-prefetched via shared routeLoaders)
const Home = lazy(routeLoaders.home);
const Explore = lazy(routeLoaders.explore);
const Destinations = lazy(routeLoaders.destinations);
const DestinationDetails = lazy(routeLoaders.destinationDetails);
const Hotels = lazy(routeLoaders.hotels);
const HotelDetails = lazy(routeLoaders.hotelDetails);
const Guides = lazy(routeLoaders.guides);
const GuideDetails = lazy(routeLoaders.guideDetails);
const About = lazy(routeLoaders.about);
const Contact = lazy(routeLoaders.contact);
const PrivacyPolicy = lazy(routeLoaders.privacyPolicy);
const TermsConditions = lazy(routeLoaders.termsConditions);
const NotFound = lazy(routeLoaders.notFound);

// Auth Pages
const Login = lazy(routeLoaders.login);
const Register = lazy(routeLoaders.register);
const ForgotPassword = lazy(routeLoaders.forgotPassword);

// Tourist Pages
const TouristDashboard = lazy(routeLoaders.touristDashboard);
const MyBookings = lazy(routeLoaders.myBookings);
const MyFavourites = lazy(routeLoaders.myFavourites);
const Profile = lazy(routeLoaders.touristProfile);

// Hotel Partner Pages
const HotelDashboard = lazy(routeLoaders.hotelDashboard);
const ManageHotel = lazy(routeLoaders.manageHotel);
const ManageRooms = lazy(routeLoaders.manageRooms);
const HotelBookings = lazy(routeLoaders.hotelBookings);
const HotelProfile = lazy(routeLoaders.hotelProfile);

// Tour Guide Partner Pages
const GuideDashboard = lazy(routeLoaders.guideDashboard);
const ManageProfile = lazy(routeLoaders.manageProfile);
const GuideBookings = lazy(routeLoaders.guideBookings);
const Availability = lazy(routeLoaders.availability);

// Admin Pages
const AdminDashboard = lazy(routeLoaders.adminDashboard);
const ManageUsers = lazy(routeLoaders.manageUsers);
const ManageHotels = lazy(routeLoaders.manageHotels);
const ManageGuides = lazy(routeLoaders.manageGuides);
const ManageDestinations = lazy(routeLoaders.manageDestinations);
const HotelApprovals = lazy(routeLoaders.hotelApprovals);
const GuideApprovals = lazy(routeLoaders.guideApprovals);
const ManageBookings = lazy(routeLoaders.manageBookings);
const ManageReviews = lazy(routeLoaders.manageReviews);
const Reports = lazy(routeLoaders.reports);
const ActivityLogs = lazy(routeLoaders.activityLogs);

const AccountProfileForm = lazy(routeLoaders.accountProfileForm);

export default function AppRoutes() {
  return (
    <Suspense fallback={<PageSkeleton />}>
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
