import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { UserCheck, CheckCircle2, XCircle, Award, Globe, MapPin } from 'lucide-react';
import { adminService } from '../../services/adminService';
import StatusBadge from '../../components/common/StatusBadge';
import LazyImage from '../../components/common/LazyImage';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import { formatUSD } from '../../utils/formatters';

const TABS = [
  { key: 'pending', label: 'Pending Review' },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
  { key: 'all', label: 'All Applications' },
];

export default function GuideApprovals() {
  const [statusFilter, setStatusFilter] = useState('pending');
  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [actingId, setActingId] = useState(null);

  const loadGuides = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminService.getGuides({
        status: statusFilter === 'all' ? undefined : statusFilter,
      });
      setGuides(res.data?.items || []);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to load tour guide applications');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadGuides();
  }, [loadGuides]);

  const handleApprove = async (guideId) => {
    setActingId(guideId);
    try {
      const res = await adminService.approveOrRejectGuide(guideId, { status: 'approved' });
      toast.success(res.message || 'Tour guide approved');
      await loadGuides();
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
      const res = await adminService.approveOrRejectGuide(rejectTarget._id, {
        status: 'rejected',
        rejectionReason: rejectionReason.trim(),
      });
      toast.success(res.message || 'Tour guide rejected');
      setRejectTarget(null);
      setRejectionReason('');
      await loadGuides();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Rejection failed');
    } finally {
      setActingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-forest-800">Tour Guide Approval Queue</h2>
        <p className="text-sm text-forest-600">
          Review guide qualifications, certifications, languages, and experience before listing them
          publicly.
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
        <Loader label="Loading tour guide applications..." />
      ) : guides.length ? (
        <div className="space-y-5">
          {guides.map((guide) => (
            <div
              key={guide._id}
              className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card"
            >
              <div className="flex flex-col justify-between gap-4 border-b border-sand-100 pb-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-4">
                  <LazyImage
                    src={
                      guide.profileImage?.url ||
                      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=75'
                    }
                    alt={guide.fullName}
                    maxWidth={200}
                    wrapperClassName="h-16 w-16 shrink-0 rounded-2xl ring-2 ring-sand-200"
                    className="h-full w-full object-cover"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-xl font-extrabold text-forest-800">{guide.fullName}</h3>
                      <StatusBadge status={guide.approvalStatus} />
                    </div>
                    <p className="mt-1 text-xs text-forest-500">
                      Account: {guide.user?.email} · {guide.experienceYears} yrs experience ·{' '}
                      {formatUSD(guide.pricing?.dailyRate)}/day
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {guide.approvalStatus !== 'approved' && (
                    <button
                      type="button"
                      disabled={actingId === guide._id}
                      onClick={() => handleApprove(guide._id)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-600 disabled:opacity-60"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Approve Guide
                    </button>
                  )}
                  {guide.approvalStatus !== 'rejected' && (
                    <button
                      type="button"
                      disabled={actingId === guide._id}
                      onClick={() => {
                        setRejectTarget(guide);
                        setRejectionReason('');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
                    >
                      <XCircle className="h-4 w-4" />
                      Reject
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-4 space-y-3 text-sm text-forest-700">
                <p>{guide.bio}</p>

                <div className="flex flex-wrap gap-6 text-xs font-semibold">
                  <span className="flex items-center gap-1.5">
                    <Globe className="h-4 w-4 text-teal-700" />
                    Languages: {guide.languages?.join(', ')}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-teal-700" />
                    Areas: {guide.areasCovered?.map((a) => a.name).join(', ') || 'None'}
                  </span>
                </div>

                {guide.certifications?.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <Award className="h-4 w-4 text-gold-600" />
                    {guide.certifications.map((cert) => (
                      <span
                        key={cert}
                        className="rounded-lg bg-gold-100 px-2.5 py-1 text-xs font-semibold text-gold-700"
                      >
                        {cert}
                      </span>
                    ))}
                  </div>
                )}

                {guide.approvalStatus === 'rejected' && guide.rejectionReason && (
                  <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                    <span className="font-bold">Rejection Reason:</span> {guide.rejectionReason}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={UserCheck}
          title={`No ${statusFilter === 'all' ? '' : statusFilter} tour guide applications`}
          description="Tour guide partner profiles awaiting verification will appear here."
        />
      )}

      <Modal
        isOpen={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title={`Reject "${rejectTarget?.fullName || ''}"`}
      >
        <form onSubmit={handleRejectSubmit} className="space-y-4">
          <p className="text-sm text-forest-600">
            Specify what needs to be updated (e.g. SLTDA certification, clearer bio, or portrait).
          </p>
          <textarea
            rows={4}
            required
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="Provide rejection reason..."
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
