import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Building2, CheckCircle2, XCircle, MapPin, Mail, Phone, Star } from 'lucide-react';
import { adminService } from '../../services/adminService';
import StatusBadge from '../../components/common/StatusBadge';
import LazyImage from '../../components/common/LazyImage';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';

const TABS = [
  { key: 'pending', label: 'Pending Review' },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
  { key: 'all', label: 'All Submissions' },
];

export default function HotelApprovals() {
  const [statusFilter, setStatusFilter] = useState('pending');
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [actingId, setActingId] = useState(null);

  const loadHotels = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminService.getHotels({
        status: statusFilter === 'all' ? undefined : statusFilter,
      });
      setHotels(res.data?.items || []);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to load hotel submissions');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadHotels();
  }, [loadHotels]);

  const handleApprove = async (hotelId) => {
    setActingId(hotelId);
    try {
      const res = await adminService.approveOrRejectHotel(hotelId, { status: 'approved' });
      toast.success(res.message || 'Hotel approved');
      await loadHotels();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Approval failed');
    } finally {
      setActingId(null);
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectionReason.trim() || !rejectTarget) return;
    setActingId(rejectTarget._id);
    try {
      const res = await adminService.approveOrRejectHotel(rejectTarget._id, {
        status: 'rejected',
        rejectionReason: rejectionReason.trim(),
      });
      toast.success(res.message || 'Hotel rejected');
      setRejectTarget(null);
      setRejectionReason('');
      await loadHotels();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Rejection failed');
    } finally {
      setActingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-forest-800">Hotel Approval Queue</h2>
        <p className="text-sm text-forest-600">
          Inspect submitted hotel photography, owner details, and facilities before granting public
          visibility.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setStatusFilter(tab.key)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              statusFilter === tab.key
                ? 'bg-forest-700 text-white'
                : 'border border-sand-300 bg-white text-forest-700 hover:bg-sand-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <Loader label="Loading hotel submissions..." />
      ) : hotels.length ? (
        <div className="space-y-5">
          {hotels.map((hotel) => (
            <div
              key={hotel._id}
              className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card"
            >
              <div className="flex flex-col justify-between gap-4 border-b border-sand-100 pb-4 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-xl font-extrabold text-forest-800">{hotel.name}</h3>
                    <StatusBadge status={hotel.approvalStatus} />
                    <span className="inline-flex items-center gap-1 rounded-full bg-ivory-200 px-2.5 py-0.5 text-xs font-bold text-forest-700">
                      <Star className="h-3 w-3 fill-gold-400 text-gold-500" />
                      {hotel.starCategory}-Star
                    </span>
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-teal-700">
                    <MapPin className="h-3.5 w-3.5" />
                    {hotel.address} · {hotel.destination?.name} ({hotel.destination?.province})
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {hotel.approvalStatus !== 'approved' && (
                    <button
                      type="button"
                      disabled={actingId === hotel._id}
                      onClick={() => handleApprove(hotel._id)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white transition hover:bg-teal-600 disabled:opacity-60"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Approve Hotel
                    </button>
                  )}
                  {hotel.approvalStatus !== 'rejected' && (
                    <button
                      type="button"
                      disabled={actingId === hotel._id}
                      onClick={() => {
                        setRejectTarget(hotel);
                        setRejectionReason('');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-bold text-red-700 transition hover:bg-red-100"
                    >
                      <XCircle className="h-4 w-4" />
                      Reject
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-4 grid gap-6 lg:grid-cols-12">
                <div className="space-y-3 lg:col-span-7">
                  <p className="text-sm leading-relaxed text-forest-700">{hotel.description}</p>
                  {hotel.facilities?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {hotel.facilities.map((fac) => (
                        <span
                          key={fac}
                          className="rounded-lg bg-ivory-200 px-2.5 py-1 text-xs font-medium text-forest-700"
                        >
                          {fac}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="rounded-xl bg-ivory-100 p-3.5 text-xs text-forest-700">
                    <p className="font-bold text-forest-800">Owner Information</p>
                    <p className="mt-1">Name: {hotel.owner?.fullName}</p>
                    <p className="flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5 text-teal-700" />
                      {hotel.owner?.email}
                    </p>
                    {hotel.owner?.phone && (
                      <p className="flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-teal-700" />
                        {hotel.owner.phone}
                      </p>
                    )}
                    <p className="mt-1 font-semibold">Room Types Listed: {hotel.roomTypeCount ?? 0}</p>
                  </div>

                  {hotel.approvalStatus === 'rejected' && hotel.rejectionReason && (
                    <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                      <span className="font-bold">Rejection Reason:</span> {hotel.rejectionReason}
                    </p>
                  )}
                </div>

                <div className="lg:col-span-5">
                  {hotel.images?.length > 0 ? (
                    <div className="grid grid-cols-2 gap-2">
                      {hotel.images.slice(0, 4).map((img, i) => (
                        <LazyImage
                          key={i}
                          src={img.url}
                          alt={`${hotel.name} preview ${i + 1}`}
                          maxWidth={400}
                          wrapperClassName="h-28 w-full rounded-xl"
                          className="h-full w-full object-cover"
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="flex h-28 items-center justify-center rounded-xl border border-dashed border-sand-300 text-xs text-forest-500">
                      No photographs uploaded
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Building2}
          title={`No ${statusFilter === 'all' ? '' : statusFilter} hotel submissions`}
          description="Hotel partner applications will appear here for administrative review."
        />
      )}

      <Modal
        isOpen={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title={`Reject "${rejectTarget?.name || ''}"`}
      >
        <form onSubmit={handleRejectSubmit} className="space-y-4">
          <p className="text-sm text-forest-600">
            Provide a clear reason so the hotel owner can address the issue and resubmit.
          </p>
          <textarea
            rows={4}
            required
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="e.g. Please upload clear exterior and room photographs and verify your street address."
            className="w-full rounded-xl border border-sand-300 bg-ivory-100 p-3 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRejectTarget(null)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={actingId === rejectTarget?._id}
              className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-700"
            >
              Confirm Rejection
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
