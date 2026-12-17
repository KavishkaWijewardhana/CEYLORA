import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CalendarCheck, Building2, UserCheck, XCircle } from 'lucide-react';
import { bookingService } from '../../services/bookingService';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import { formatUSD } from '../../utils/formatters';

export default function MyBookings() {
  const [tab, setTab] = useState('hotel');
  const [hotelBookings, setHotelBookings] = useState([]);
  const [guideBookings, setGuideBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const [hRes, gRes] = await Promise.all([
        bookingService.getMyHotelBookings({ limit: 30 }),
        bookingService.getMyGuideBookings({ limit: 30 }),
      ]);
      setHotelBookings(hRes.data?.items || []);
      setGuideBookings(gRes.data?.items || []);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not load your bookings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleCancelHotel = async (bookingId) => {
    try {
      await bookingService.cancelHotelBooking(bookingId, 'Cancelled by traveler');
      toast.success('Hotel booking cancelled');
      await loadBookings();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not cancel booking');
    }
  };

  const handleCancelGuide = async (bookingId) => {
    try {
      await bookingService.updateGuideBookingStatus(bookingId, 'cancelled');
      toast.success('Tour guide booking cancelled');
      await loadBookings();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not cancel guide booking');
    }
  };

  if (loading) return <Loader label="Loading your reservations..." />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-forest-800">My Bookings</h2>
        <p className="text-sm text-forest-600">
          Track reservation status, check-in schedules, and payment states across hotels and tour
          guides.
        </p>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab('hotel')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
            tab === 'hotel'
              ? 'bg-forest-700 text-white'
              : 'border border-sand-300 bg-white text-forest-700 hover:bg-sand-100'
          }`}
        >
          <Building2 className="h-4 w-4" />
          Hotel Bookings ({hotelBookings.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('guide')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
            tab === 'guide'
              ? 'bg-forest-700 text-white'
              : 'border border-sand-300 bg-white text-forest-700 hover:bg-sand-100'
          }`}
        >
          <UserCheck className="h-4 w-4" />
          Tour Guide Bookings ({guideBookings.length})
        </button>
      </div>

      {tab === 'hotel' ? (
        hotelBookings.length ? (
          <div className="space-y-4">
            {hotelBookings.map((b) => (
              <div
                key={b._id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-sand-200 bg-white p-5 shadow-card md:flex-row md:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-forest-500">
                      {b.bookingCode}
                    </span>
                    <StatusBadge status={b.status} />
                    <span className="rounded-full bg-ivory-200 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-forest-700">
                      Payment: {b.paymentStatus}
                    </span>
                  </div>
                  <Link
                    to={`/hotels/${b.hotel?.slug || b.hotel?._id}`}
                    className="block text-lg font-extrabold text-forest-800 hover:text-teal-700"
                  >
                    {b.hotel?.name}
                  </Link>
                  <p className="text-xs font-semibold text-teal-700">
                    {b.room?.roomType} · {b.roomsBooked} room(s) · {b.guests} guest(s)
                  </p>
                  <p className="text-xs text-forest-600">
                    {new Date(b.checkInDate).toLocaleDateString()} →{' '}
                    {new Date(b.checkOutDate).toLocaleDateString()} ({b.nights} night(s))
                  </p>
                </div>

                <div className="flex flex-col items-start gap-2 md:items-end">
                  <p className="text-xl font-extrabold text-forest-800">
                    {formatUSD(b.totalPrice)}
                  </p>
                  {['pending', 'confirmed'].includes(b.status) && (
                    <button
                      type="button"
                      onClick={() => handleCancelHotel(b._id)}
                      className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Cancel Booking
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={CalendarCheck}
            title="No hotel bookings yet"
            description="Explore verified Sri Lankan hotels and reserve your next stay."
            action={
              <Link to="/hotels" className="btn-primary">
                Browse Hotels
              </Link>
            }
          />
        )
      ) : guideBookings.length ? (
        <div className="space-y-4">
          {guideBookings.map((b) => (
            <div
              key={b._id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-sand-200 bg-white p-5 shadow-card md:flex-row md:items-center"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-forest-500">
                    {b.bookingCode}
                  </span>
                  <StatusBadge status={b.status} />
                  <span className="rounded-full bg-ivory-200 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-forest-700">
                    Payment: {b.paymentStatus}
                  </span>
                </div>
                <Link
                  to={`/guides/${b.guide?.slug || b.guide?._id}`}
                  className="block text-lg font-extrabold text-forest-800 hover:text-teal-700"
                >
                  {b.guide?.fullName} — {b.tourPackage}
                </Link>
                <p className="text-xs font-semibold text-teal-700">
                  {b.destination?.name} · {b.durationValue} {b.durationType} ·{' '}
                  {b.numberOfTourists} traveler(s)
                </p>
                <p className="text-xs text-forest-600">
                  Tour Date: {new Date(b.tourDate).toLocaleDateString()}
                </p>
              </div>

              <div className="flex flex-col items-start gap-2 md:items-end">
                <p className="text-xl font-extrabold text-forest-800">
                  {formatUSD(b.totalPrice)}
                </p>
                {['pending', 'accepted'].includes(b.status) && (
                  <button
                    type="button"
                    onClick={() => handleCancelGuide(b._id)}
                    className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Cancel Request
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={UserCheck}
          title="No tour guide bookings yet"
          description="Find a licensed Sri Lankan tour guide to tailor your journey."
          action={
            <Link to="/guides" className="btn-primary">
              Browse Tour Guides
            </Link>
          }
        />
      )}
    </div>
  );
}
