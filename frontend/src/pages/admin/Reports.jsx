import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { BarChart3, Mail, Building2, UserCheck } from 'lucide-react';
import { adminService } from '../../services/adminService';
import Loader from '../../components/common/Loader';
import StatusBadge from '../../components/common/StatusBadge';
import { formatUSD } from '../../utils/formatters';

export default function Reports() {
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .getReports()
      .then((res) => setReports(res))
      .catch((err) => toast.error(err.friendlyMessage || 'Failed to load reports'))
      .finally(() => setLoading(false));
  }, []);

  const handleInquiryStatus = async (id, status) => {
    try {
      await adminService.updateContactStatus(id, status);
      setReports((prev) => ({
        ...prev,
        contactMessages: prev.contactMessages.map((m) =>
          m._id === id ? { ...m, status } : m
        ),
      }));
      toast.success(`Inquiry marked as ${status}`);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not update status');
    }
  };

  if (loading) return <Loader label="Generating platform reports..." />;

  const { provinceStats = [], topHotels = [], topGuides = [], contactMessages = [] } =
    reports || {};

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-extrabold text-forest-800">Reports & Inquiries</h2>
        <p className="text-sm text-forest-600">
          Provincial destination distribution, top-performing partners, and contact desk messages.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Top Hotels */}
        <div className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card">
          <h3 className="flex items-center gap-2 text-base font-extrabold text-forest-800">
            <Building2 className="h-5 w-5 text-teal-700" />
            Top Hotels by Confirmed Booking Value
          </h3>
          {topHotels.length ? (
            <ul className="mt-4 divide-y divide-sand-100 text-sm">
              {topHotels.map((h) => (
                <li key={h._id} className="flex items-center justify-between py-2.5">
                  <span className="font-semibold text-forest-800">{h.name}</span>
                  <span className="text-xs font-bold text-teal-700">
                    {h.bookings} bookings · {formatUSD(h.revenue)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-xs text-forest-500">No confirmed hotel revenue yet.</p>
          )}
        </div>

        {/* Top Guides */}
        <div className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card">
          <h3 className="flex items-center gap-2 text-base font-extrabold text-forest-800">
            <UserCheck className="h-5 w-5 text-teal-700" />
            Top Tour Guides by Booking Value
          </h3>
          {topGuides.length ? (
            <ul className="mt-4 divide-y divide-sand-100 text-sm">
              {topGuides.map((g) => (
                <li key={g._id} className="flex items-center justify-between py-2.5">
                  <span className="font-semibold text-forest-800">{g.name}</span>
                  <span className="text-xs font-bold text-teal-700">
                    {g.bookings} tours · {formatUSD(g.revenue)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-xs text-forest-500">No accepted guide bookings yet.</p>
          )}
        </div>
      </div>

      {/* Province Coverage */}
      <div className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card">
        <h3 className="flex items-center gap-2 text-base font-extrabold text-forest-800">
          <BarChart3 className="h-5 w-5 text-teal-700" />
          Sri Lanka Province Coverage Summary
        </h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {provinceStats.map((p) => (
            <div key={p.province} className="rounded-xl border border-sand-200 bg-ivory-100 p-3.5">
              <p className="text-sm font-bold text-forest-800">{p.province} Province</p>
              <p className="mt-1 text-xs text-forest-600">
                {p.destinations} destination(s) · Avg Rating {p.avgRating || 'N/A'}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Contact Messages */}
      <div className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card">
        <h3 className="flex items-center gap-2 text-base font-extrabold text-forest-800">
          <Mail className="h-5 w-5 text-teal-700" />
          Contact Desk Inquiries ({contactMessages.length})
        </h3>
        {contactMessages.length ? (
          <div className="mt-4 space-y-3">
            {contactMessages.map((msg) => (
              <div
                key={msg._id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-sand-200 bg-ivory-100 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-forest-800">{msg.subject}</span>
                    <StatusBadge status={msg.status === 'new' ? 'pending' : 'approved'} />
                  </div>
                  <p className="mt-1 text-xs text-forest-700">{msg.message}</p>
                  <p className="mt-1 text-[11px] text-forest-500">
                    From {msg.name} ({msg.email}) · {new Date(msg.createdAt).toLocaleString()}
                  </p>
                </div>

                <select
                  value={msg.status}
                  onChange={(e) => handleInquiryStatus(msg._id, e.target.value)}
                  className="rounded-xl border border-sand-300 bg-white px-3 py-1.5 text-xs font-bold text-forest-700"
                >
                  <option value="new">New</option>
                  <option value="read">Read</option>
                  <option value="replied">Replied</option>
                </select>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-xs text-forest-500">No contact inquiries submitted yet.</p>
        )}
      </div>
    </div>
  );
}
