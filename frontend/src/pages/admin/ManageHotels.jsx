import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Building2, Trash2, Star, ExternalLink } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { hotelService } from '../../services/hotelService';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';

export default function ManageHotels() {
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminService.getHotels({ limit: 50 });
      setHotels(res.data?.items || []);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to load hotels');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async (id, name) => {
    try {
      await hotelService.deleteHotel(id);
      toast.success(`Deleted ${name}`);
      setHotels((prev) => prev.filter((h) => h._id !== id));
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not delete hotel');
    }
  };

  if (loading) return <Loader label="Loading hotels..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold text-forest-800">Hotel Listings Management</h2>
          <p className="text-sm text-forest-600">
            View all registered hotels across Sri Lanka, their room inventory counts, and approval
            state.
          </p>
        </div>
        <Link to="/admin/hotel-approvals" className="btn-primary text-xs">
          Open Approval Queue
        </Link>
      </div>

      {hotels.length ? (
        <div className="overflow-x-auto rounded-2xl border border-sand-200 bg-white shadow-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-sand-200 bg-ivory-100 text-xs uppercase tracking-wider text-forest-600">
              <tr>
                <th className="px-5 py-3.5">Hotel</th>
                <th className="px-5 py-3.5">Destination</th>
                <th className="px-5 py-3.5">Owner</th>
                <th className="px-5 py-3.5">Rooms</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-100">
              {hotels.map((h) => (
                <tr key={h._id} className="hover:bg-ivory-100/60">
                  <td className="px-5 py-3.5">
                    <p className="font-bold text-forest-800">{h.name}</p>
                    <p className="flex items-center gap-1 text-xs text-forest-500">
                      <Star className="h-3 w-3 fill-gold-400 text-gold-500" />
                      {h.starCategory}-Star · Rating {h.averageRating || 'New'}
                    </p>
                  </td>
                  <td className="px-5 py-3.5 text-forest-700">
                    {h.destination?.name} ({h.destination?.province})
                  </td>
                  <td className="px-5 py-3.5 text-xs text-forest-600">
                    <p className="font-semibold text-forest-800">{h.owner?.fullName}</p>
                    <p>{h.owner?.email}</p>
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-forest-700">
                    {h.roomTypeCount ?? 0}
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={h.approvalStatus} />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      {h.approvalStatus === 'approved' && (
                        <Link
                          to={`/hotels/${h.slug || h._id}`}
                          className="rounded-lg p-1.5 text-teal-700 hover:bg-sand-100"
                          title="View Public Page"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDelete(h._id, h.name)}
                        className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                        title="Delete Hotel"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState icon={Building2} title="No hotels registered yet" />
      )}
    </div>
  );
}
