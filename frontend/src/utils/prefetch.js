import { prefetchApi } from '../services/api';

/**
 * Shared dynamic import loaders so React.lazy and hover/boot prefetching
 * warm the exact same ES module chunks.
 */
export const routeLoaders = {
  // Layouts
  touristLayout: () => import('../layouts/TouristLayout'),
  hotelLayout: () => import('../layouts/HotelLayout'),
  guideLayout: () => import('../layouts/GuideLayout'),
  adminLayout: () => import('../layouts/AdminLayout'),

  // Public Pages
  home: () => import('../pages/public/Home'),
  explore: () => import('../pages/public/Explore'),
  destinations: () => import('../pages/public/Destinations'),
  destinationDetails: () => import('../pages/public/DestinationDetails'),
  hotels: () => import('../pages/public/Hotels'),
  hotelDetails: () => import('../pages/public/HotelDetails'),
  guides: () => import('../pages/public/Guides'),
  guideDetails: () => import('../pages/public/GuideDetails'),
  about: () => import('../pages/public/About'),
  contact: () => import('../pages/public/Contact'),
  privacyPolicy: () => import('../pages/public/PrivacyPolicy'),
  termsConditions: () => import('../pages/public/TermsConditions'),
  notFound: () => import('../pages/public/NotFound'),

  // Auth Pages
  login: () => import('../pages/auth/Login'),
  register: () => import('../pages/auth/Register'),
  forgotPassword: () => import('../pages/auth/ForgotPassword'),

  // Tourist Pages
  touristDashboard: () => import('../pages/tourist/TouristDashboard'),
  myBookings: () => import('../pages/tourist/MyBookings'),
  myFavourites: () => import('../pages/tourist/MyFavourites'),
  touristProfile: () => import('../pages/tourist/Profile'),

  // Hotel Partner Pages
  hotelDashboard: () => import('../pages/hotel/HotelDashboard'),
  manageHotel: () => import('../pages/hotel/ManageHotel'),
  manageRooms: () => import('../pages/hotel/ManageRooms'),
  hotelBookings: () => import('../pages/hotel/HotelBookings'),
  hotelProfile: () => import('../pages/hotel/HotelProfile'),

  // Guide Partner Pages
  guideDashboard: () => import('../pages/guide/GuideDashboard'),
  manageProfile: () => import('../pages/guide/ManageProfile'),
  guideBookings: () => import('../pages/guide/GuideBookings'),
  availability: () => import('../pages/guide/Availability'),

  // Admin Pages
  adminDashboard: () => import('../pages/admin/AdminDashboard'),
  manageUsers: () => import('../pages/admin/ManageUsers'),
  manageHotels: () => import('../pages/admin/ManageHotels'),
  manageGuides: () => import('../pages/admin/ManageGuides'),
  manageDestinations: () => import('../pages/admin/ManageDestinations'),
  hotelApprovals: () => import('../pages/admin/HotelApprovals'),
  guideApprovals: () => import('../pages/admin/GuideApprovals'),
  manageBookings: () => import('../pages/admin/ManageBookings'),
  manageReviews: () => import('../pages/admin/ManageReviews'),
  reports: () => import('../pages/admin/Reports'),
  activityLogs: () => import('../pages/admin/ActivityLogs'),
  accountProfileForm: () => import('../components/dashboard/AccountProfileForm'),
};

const prefetchedChunks = new Set();

const warmChunk = (key) => {
  if (prefetchedChunks.has(key)) return;
  const loader = routeLoaders[key];
  if (!loader) return;
  prefetchedChunks.add(key);
  loader().catch(() => {
    prefetchedChunks.delete(key);
  });
};

/**
 * Prefetches both the lazy JS bundle chunk AND the database API data for a target path.
 * Call on link hover/focus or at initial page boot to eliminate render-then-fetch waterfalls.
 */
export function prefetchRoute(rawPath = '/') {
  const [pathname, queryString] = String(rawPath || '/').split('?');
  const params = new URLSearchParams(queryString || '');

  if (pathname === '/' || pathname === '') {
    warmChunk('home');
    prefetchApi('/public/home');
    return;
  }

  if (pathname === '/explore') {
    warmChunk('explore');
    prefetchApi('/destinations', { limit: 9, page: 1, fields: 'summary' });
    return;
  }

  if (pathname === '/destinations') {
    warmChunk('destinations');
    const query = { sort: params.get('sort') || 'rating', page: Number(params.get('page')) || 1, limit: 9, fields: 'summary' };
    if (params.get('province')) query.province = params.get('province');
    if (params.get('category')) query.category = params.get('category');
    if (params.get('search')) query.search = params.get('search');
    prefetchApi('/destinations', query);
    return;
  }

  if (pathname.startsWith('/destinations/')) {
    const idOrSlug = pathname.replace('/destinations/', '').split('/')[0];
    warmChunk('destinationDetails');
    if (idOrSlug) prefetchApi(`/destinations/${idOrSlug}`);
    return;
  }

  if (pathname === '/hotels') {
    warmChunk('hotels');
    const query = { sort: params.get('sort') || 'rating', page: Number(params.get('page')) || 1, limit: 9 };
    if (params.get('province')) query.province = params.get('province');
    if (params.get('destination')) query.destination = params.get('destination');
    prefetchApi('/hotels', query);
    return;
  }

  if (pathname.startsWith('/hotels/')) {
    const idOrSlug = pathname.replace('/hotels/', '').split('/')[0];
    warmChunk('hotelDetails');
    if (idOrSlug) prefetchApi(`/hotels/${idOrSlug}`);
    return;
  }

  if (pathname === '/guides') {
    warmChunk('guides');
    const query = { sort: params.get('sort') || 'rating', page: Number(params.get('page')) || 1, limit: 9 };
    if (params.get('language')) query.language = params.get('language');
    if (params.get('category')) query.category = params.get('category');
    if (params.get('destination')) query.destination = params.get('destination');
    prefetchApi('/guides', query);
    return;
  }

  if (pathname.startsWith('/guides/')) {
    const idOrSlug = pathname.replace('/guides/', '').split('/')[0];
    warmChunk('guideDetails');
    if (idOrSlug) prefetchApi(`/guides/${idOrSlug}`);
    return;
  }

  if (pathname === '/about') return warmChunk('about');
  if (pathname === '/contact') return warmChunk('contact');
  if (pathname === '/login') return warmChunk('login');
  if (pathname === '/register') return warmChunk('register');
  if (pathname === '/forgot-password') return warmChunk('forgotPassword');

  if (pathname.startsWith('/tourist')) {
    warmChunk('touristLayout');
    if (pathname === '/tourist') warmChunk('touristDashboard');
    else if (pathname === '/tourist/bookings') warmChunk('myBookings');
    else if (pathname === '/tourist/favourites') warmChunk('myFavourites');
    else if (pathname === '/tourist/profile') warmChunk('touristProfile');
    return;
  }

  if (pathname.startsWith('/hotel')) {
    warmChunk('hotelLayout');
    if (pathname === '/hotel') warmChunk('hotelDashboard');
    else if (pathname === '/hotel/manage') warmChunk('manageHotel');
    else if (pathname === '/hotel/rooms') warmChunk('manageRooms');
    else if (pathname === '/hotel/bookings') warmChunk('hotelBookings');
    else if (pathname === '/hotel/profile') warmChunk('hotelProfile');
    return;
  }

  if (pathname.startsWith('/guide')) {
    warmChunk('guideLayout');
    if (pathname === '/guide') warmChunk('guideDashboard');
    else if (pathname === '/guide/manage-profile') warmChunk('manageProfile');
    else if (pathname === '/guide/bookings') warmChunk('guideBookings');
    else if (pathname === '/guide/availability') warmChunk('availability');
    return;
  }

  if (pathname.startsWith('/admin')) {
    warmChunk('adminLayout');
    if (pathname === '/admin') {
      warmChunk('adminDashboard');
      prefetchApi('/admin/dashboard');
    } else if (pathname === '/admin/users' || pathname === '/admin/tourists') {
      warmChunk('manageUsers');
    } else if (pathname === '/admin/hotels') {
      warmChunk('manageHotels');
    } else if (pathname === '/admin/guides') {
      warmChunk('manageGuides');
    } else if (pathname === '/admin/destinations') {
      warmChunk('manageDestinations');
    } else if (pathname === '/admin/hotel-approvals') {
      warmChunk('hotelApprovals');
    } else if (pathname === '/admin/guide-approvals') {
      warmChunk('guideApprovals');
    } else if (pathname === '/admin/hotel-bookings' || pathname === '/admin/guide-bookings') {
      warmChunk('manageBookings');
    } else if (pathname === '/admin/reviews') {
      warmChunk('manageReviews');
    } else if (pathname === '/admin/reports') {
      warmChunk('reports');
    } else if (pathname === '/admin/activity-logs') {
      warmChunk('activityLogs');
    }
  }
}

/**
 * Invoked at boot (main.jsx) before React mounts so database requests start
 * immediately in parallel with lazy route bundle loading.
 */
export function bootstrapInitialRoutePrefetch() {
  if (typeof window === 'undefined') return;
  const fullPath = `${window.location.pathname}${window.location.search || ''}`;
  prefetchRoute(fullPath);
}
