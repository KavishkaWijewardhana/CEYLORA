import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { CalendarCheck, CheckCircle2, XCircle, Check } from 'lucide-react';
import { bookingService } from '../../services/bookingService';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import { formatUSD } from '../../utils/formatters';

const STATUS_TABS = ['all', 'pending', 'confirmed', 'completed', 'rejected', 'cancelled'];

export default function HotelBookings() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await bookingService.getOwnerHotelBookings({
        status: statusFilter === 'all' ? undefined : statusFilter,
        limit: 30,
      });
      setBookings(res.data?.items || []);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not load hotel reservations');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatus = async (id, status) => {
    setActingId(id);
    try {
      const res = await bookingService.updateHotelBookingStatus(id, status);
      toast.success(res.message || `Booking ${status}`);
      await load();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not update booking');
    } finally {
      setActingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-forest-800">Incoming & Confirmed Reservations</h2>
        <p className="text-sm text-forest-600">
          Review guest booking requests, confirm availability, and mark completed stays.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusFilter(tab)}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold capitalize transition ${
              statusFilter === tab
                ? 'bg-forest-700 text-white'
                : 'border border-sand-300 bg-white text-forest-700 hover:bg-sand-100'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <Loader label="Loading reservations..." />
      ) : bookings.length ? (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div
              key={b._id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-sand-200 bg-white p-5 shadow-card lg:flex-row lg:items-center"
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
                <p className="text-base font-extrabold text-forest-800">
                  {b.tourist?.fullName} ({b.tourist?.country || 'Guest'})
                </p>
                <p className="text-xs font-semibold text-teal-700">
                  {b.room?.roomType} · {b.roomsBooked} room(s) · {b.guests} guest(s)
                </p>
                <p className="text-xs text-forest-600">
                  {new Date(b.checkInDate).toLocaleDateString()} →{' '}
                  {new Date(b.checkOutDate).toLocaleDateString()} ({b.nights} night(s))
                </p>
                {b.specialRequests && (
                  <p className="text-xs italic text-forest-500">Note: “{b.specialRequests}”</p>
                )}
              </div>

              <div className="flex flex-col items-start gap-2.5 lg:items-end">
                <p className="text-xl font-extrabold text-forest-800">{formatUSD(b.totalPrice)}</p>
                <div className="flex flex-wrap gap-2">
                  {b.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        disabled={actingId === b._id}
                        onClick={() => handleStatus(b._id, 'confirmed')}
                        className="inline-flex items-center gap-1 rounded-xl bg-teal-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-teal-600"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Confirm
                      </button>
                      <button
                        type="button"
                        disabled={actingId === b._id}
                        onClick={() => handleStatus(b._id, 'rejected')}
                        className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    </>
                  )}
                  {b.status === 'confirmed' && (
                    <button
                      type="button"
                      disabled={actingId === b._id}
                      onClick={() => handleStatus(b._id, 'completed')}
                      className="inline-flex items-center gap-1 rounded-xl bg-forest-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-forest-600"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Mark Completed
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={CalendarCheck}
          title="No hotel reservations found"
          description="Incoming booking requests from tourists will appear here."
        />
      )}
    </div>
  );
}
