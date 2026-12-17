import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { CalendarCheck, Building2, UserCheck } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { bookingService } from '../../services/bookingService';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import { formatUSD } from '../../utils/formatters';

export default function ManageBookings({ defaultType = 'hotel' }) {
  const [type, setType] = useState(defaultType);
  const [statusFilter, setStatusFilter] = useState('all');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setType(defaultType);
  }, [defaultType]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminService.getBookings({
        type,
        status: statusFilter === 'all' ? undefined : statusFilter,
        limit: 30,
      });
      setBookings(res.data?.items || []);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  }, [type, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatusChange = async (id, nextStatus) => {
    try {
      if (type === 'hotel') {
        if (nextStatus === 'cancelled') {
          await bookingService.cancelHotelBooking(id, 'Cancelled by administrator');
        } else {
          await bookingService.updateHotelBookingStatus(id, nextStatus);
        }
      } else {
        await bookingService.updateGuideBookingStatus(id, nextStatus);
      }
      toast.success(`Booking marked as ${nextStatus}`);
      await load();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not update booking status');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-forest-800">
          {type === 'hotel' ? 'Hotel Bookings Oversight' : 'Tour Guide Bookings Oversight'}
        </h2>
        <p className="text-sm text-forest-600">
          Monitor and manage reservation workflows across Ceylon Escape.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setType('hotel')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold ${
              type === 'hotel'
                ? 'bg-forest-700 text-white'
                : 'border border-sand-300 bg-white text-forest-700'
            }`}
          >
            <Building2 className="h-4 w-4" />
            Hotel Bookings
          </button>
          <button
            type="button"
            onClick={() => setType('guide')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold ${
              type === 'guide'
                ? 'bg-forest-700 text-white'
                : 'border border-sand-300 bg-white text-forest-700'
            }`}
          >
            <UserCheck className="h-4 w-4" />
            Guide Bookings
          </button>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-sand-300 bg-white px-3 py-2 text-xs font-bold text-forest-700"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          {type === 'hotel' ? (
            <option value="confirmed">Confirmed</option>
          ) : (
            <option value="accepted">Accepted</option>
          )}
          <option value="completed">Completed</option>
          <option value="rejected">Rejected</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <Loader label="Loading bookings..." />
      ) : bookings.length ? (
        <div className="overflow-x-auto rounded-2xl border border-sand-200 bg-white shadow-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-sand-200 bg-ivory-100 text-xs uppercase tracking-wider text-forest-600">
              <tr>
                <th className="px-5 py-3.5">Code</th>
                <th className="px-5 py-3.5">Tourist</th>
                <th className="px-5 py-3.5">{type === 'hotel' ? 'Hotel & Room' : 'Guide & Tour'}</th>
                <th className="px-5 py-3.5">Dates</th>
                <th className="px-5 py-3.5">Total</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Admin Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-100">
              {bookings.map((b) => (
                <tr key={b._id} className="hover:bg-ivory-100/60">
                  <td className="px-5 py-3.5 font-mono text-xs font-bold text-forest-600">
                    {b.bookingCode}
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-bold text-forest-800">{b.tourist?.fullName}</p>
                    <p className="text-xs text-forest-500">{b.tourist?.email}</p>
                  </td>
                  <td className="px-5 py-3.5 text-xs">
                    {type === 'hotel' ? (
                      <>
                        <p className="font-bold text-forest-800">{b.hotel?.name}</p>
                        <p className="text-forest-500">
                          {b.room?.roomType} ({b.roomsBooked} room)
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="font-bold text-forest-800">{b.guide?.fullName}</p>
                        <p className="text-forest-500">
                          {b.destination?.name} · {b.tourPackage}
                        </p>
                      </>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-forest-600">
                    {type === 'hotel'
                      ? `${new Date(b.checkInDate).toLocaleDateString()} → ${new Date(
                          b.checkOutDate
                        ).toLocaleDateString()}`
                      : new Date(b.tourDate).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-3.5 font-bold text-forest-800">
                    {formatUSD(b.totalPrice)}
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={b.status} />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex gap-1.5">
                      {b.status === 'pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              handleStatusChange(b._id, type === 'hotel' ? 'confirmed' : 'accepted')
                            }
                            className="rounded-lg bg-teal-700 px-2.5 py-1 text-[11px] font-bold text-white"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStatusChange(b._id, 'rejected')}
                            className="rounded-lg bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-700"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {['pending', 'confirmed', 'accepted'].includes(b.status) && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(b._id, 'cancelled')}
                          className="rounded-lg border border-sand-300 px-2.5 py-1 text-[11px] font-semibold text-forest-700"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState icon={CalendarCheck} title="No bookings found" />
      )}
    </div>
  );
}
