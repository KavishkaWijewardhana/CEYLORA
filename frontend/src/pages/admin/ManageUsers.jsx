import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Search, ShieldOff, ShieldCheck, Users } from 'lucide-react';
import { adminService } from '../../services/adminService';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';

export default function ManageUsers({ defaultRoleFilter = 'all', title = 'User Management' }) {
  const [role, setRole] = useState(defaultRoleFilter);
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setRole(defaultRoleFilter);
    setPage(1);
  }, [defaultRoleFilter]);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminService.getUsers({
        role: role !== 'all' ? role : undefined,
        status: status !== 'all' ? status : undefined,
        search: search.trim() || undefined,
        page,
        limit: 15,
      });
      setUsers(res.data?.items || []);
      setPagination(res.pagination || null);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [role, status, search, page]);

  useEffect(() => {
    const t = setTimeout(loadUsers, 200);
    return () => clearTimeout(t);
  }, [loadUsers]);

  const toggleStatus = async (user) => {
    const nextStatus = user.accountStatus === 'suspended' ? 'active' : 'suspended';
    try {
      const res = await adminService.updateUserStatus(user._id, nextStatus);
      toast.success(res.message || `Account ${nextStatus}`);
      setUsers((prev) =>
        prev.map((u) => (u._id === user._id ? { ...u, accountStatus: nextStatus } : u))
      );
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not update user status');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-forest-800">{title}</h2>
        <p className="text-sm text-forest-600">
          Inspect registered accounts, filter by role, and activate or suspend platform access.
        </p>
      </div>

      <div className="grid gap-3 rounded-2xl border border-sand-200 bg-white p-4 shadow-card sm:grid-cols-12">
        <div className="relative sm:col-span-6">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-forest-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name, email, country..."
            className="w-full rounded-xl border border-sand-200 bg-ivory-100 py-2.5 pl-10 pr-3 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="sm:col-span-3">
          <select
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              setPage(1);
            }}
            disabled={defaultRoleFilter !== 'all'}
            className="w-full rounded-xl border border-sand-200 bg-ivory-100 px-3 py-2.5 text-sm disabled:opacity-60"
          >
            <option value="all">All Roles</option>
            <option value="tourist">Tourists</option>
            <option value="hotel">Hotel Owners</option>
            <option value="guide">Tour Guides</option>
            <option value="admin">Admins</option>
          </select>
        </div>

        <div className="sm:col-span-3">
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-sand-200 bg-ivory-100 px-3 py-2.5 text-sm"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </div>

      {loading ? (
        <Loader label="Loading users..." />
      ) : users.length ? (
        <>
          <div className="overflow-x-auto rounded-2xl border border-sand-200 bg-white shadow-card">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-sand-200 bg-ivory-100 text-xs uppercase tracking-wider text-forest-600">
                <tr>
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Country</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Joined</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-100">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-ivory-100/60">
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-forest-800">{u.fullName}</p>
                      <p className="text-xs text-forest-500">{u.email}</p>
                    </td>
                    <td className="px-5 py-3.5 capitalize font-semibold text-teal-700">{u.role}</td>
                    <td className="px-5 py-3.5 text-forest-600">{u.country || '—'}</td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={u.accountStatus} />
                    </td>
                    <td className="px-5 py-3.5 text-xs text-forest-500">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {u.role !== 'admin' && (
                        <button
                          type="button"
                          onClick={() => toggleStatus(u)}
                          className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold ${
                            u.accountStatus === 'suspended'
                              ? 'bg-teal-700 text-white hover:bg-teal-600'
                              : 'border border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                          }`}
                        >
                          {u.accountStatus === 'suspended' ? (
                            <>
                              <ShieldCheck className="h-3.5 w-3.5" />
                              Activate
                            </>
                          ) : (
                            <>
                              <ShieldOff className="h-3.5 w-3.5" />
                              Suspend
                            </>
                          )}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      ) : (
        <EmptyState icon={Users} title="No matching users found" />
      )}
    </div>
  );
}
