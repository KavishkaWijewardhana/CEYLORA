import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { UserCheck, ExternalLink } from 'lucide-react';
import { adminService } from '../../services/adminService';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import { formatUSD } from '../../utils/formatters';

export default function ManageGuides() {
  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .getGuides({ limit: 50 })
      .then((res) => setGuides(res.data?.items || []))
      .catch((err) => toast.error(err.friendlyMessage || 'Failed to load tour guides'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader label="Loading tour guides..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold text-forest-800">Tour Guide Listings</h2>
          <p className="text-sm text-forest-600">
            Overview of all registered Sri Lankan tour guides and their verification statuses.
          </p>
        </div>
        <Link to="/admin/guide-approvals" className="btn-primary text-xs">
          Open Guide Approvals
        </Link>
      </div>

      {guides.length ? (
        <div className="overflow-x-auto rounded-2xl border border-sand-200 bg-white shadow-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-sand-200 bg-ivory-100 text-xs uppercase tracking-wider text-forest-600">
              <tr>
                <th className="px-5 py-3.5">Guide</th>
                <th className="px-5 py-3.5">Languages</th>
                <th className="px-5 py-3.5">Experience</th>
                <th className="px-5 py-3.5">Daily Rate</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Public Link</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-100">
              {guides.map((g) => (
                <tr key={g._id} className="hover:bg-ivory-100/60">
                  <td className="px-5 py-3.5">
                    <p className="font-bold text-forest-800">{g.fullName}</p>
                    <p className="text-xs text-forest-500">{g.user?.email}</p>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-forest-700">
                    {g.languages?.join(', ')}
                  </td>
                  <td className="px-5 py-3.5 text-forest-700">{g.experienceYears} yrs</td>
                  <td className="px-5 py-3.5 font-bold text-forest-800">
                    {formatUSD(g.pricing?.dailyRate)}
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={g.approvalStatus} />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {g.approvalStatus === 'approved' ? (
                      <Link
                        to={`/guides/${g.slug || g._id}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 hover:underline"
                      >
                        View
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    ) : (
                      <span className="text-xs text-forest-400">Hidden</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState icon={UserCheck} title="No tour guides registered yet" />
      )}
    </div>
  );
}
