import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { ScrollText } from 'lucide-react';
import { adminService } from '../../services/adminService';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';

export default function ActivityLogs() {
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminService.getActivityLogs({ page, limit: 25 });
      setLogs(res.data?.items || []);
      setPagination(res.pagination || null);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to load activity logs');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-forest-800">System Activity Logs</h2>
        <p className="text-sm text-forest-600">
          Chronological audit trail of registrations, partner approvals, bookings, and moderation.
        </p>
      </div>

      {loading ? (
        <Loader label="Loading system logs..." />
      ) : logs.length ? (
        <>
          <div className="overflow-x-auto rounded-2xl border border-sand-200 bg-white shadow-card">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-sand-200 bg-ivory-100 text-xs uppercase tracking-wider text-forest-600">
                <tr>
                  <th className="px-5 py-3.5">Timestamp</th>
                  <th className="px-5 py-3.5">Actor</th>
                  <th className="px-5 py-3.5">Action</th>
                  <th className="px-5 py-3.5">Entity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-100">
                {logs.map((log) => (
                  <tr key={log._id} className="hover:bg-ivory-100/60">
                    <td className="px-5 py-3 text-xs text-forest-500">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="px-5 py-3 text-xs">
                      <p className="font-bold text-forest-800">
                        {log.actor?.fullName || 'System'}
                      </p>
                      <p className="text-forest-500">{log.actor?.email || '—'}</p>
                    </td>
                    <td className="px-5 py-3 font-mono text-xs font-bold text-teal-700">
                      {log.action}
                    </td>
                    <td className="px-5 py-3 text-xs text-forest-600">{log.entityType}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      ) : (
        <EmptyState icon={ScrollText} title="No activity logs recorded yet" />
      )}
    </div>
  );
}
