import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { MessageSquare, Eye, EyeOff, Flag, Trash2 } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { reviewService } from '../../services/reviewService';
import StatusBadge from '../../components/common/StatusBadge';
import RatingStars from '../../components/common/RatingStars';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';

export default function ManageReviews() {
  const [filter, setFilter] = useState('all');
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminService.getReviews({
        moderationStatus: filter === 'all' ? undefined : filter,
        limit: 30,
      });
      setReviews(res.data?.items || []);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to load reviews');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleModerate = async (id, moderationStatus) => {
    try {
      await adminService.moderateReview(id, moderationStatus);
      toast.success(`Review marked ${moderationStatus}`);
      await load();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Moderation failed');
    }
  };

  const handleDelete = async (id) => {
    try {
      await reviewService.deleteReview(id);
      toast.success('Review deleted');
      setReviews((prev) => prev.filter((r) => r._id !== id));
    } catch (err) {
      toast.error(err.friendlyMessage || 'Delete failed');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-forest-800">Reviews & Feedback Moderation</h2>
        <p className="text-sm text-forest-600">
          Review traveler feedback across destinations, hotels, and tour guides.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {['all', 'published', 'flagged', 'hidden'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`rounded-xl px-4 py-2 text-xs font-bold capitalize ${
              filter === tab
                ? 'bg-forest-700 text-white'
                : 'border border-sand-300 bg-white text-forest-700'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <Loader label="Loading reviews..." />
      ) : reviews.length ? (
        <div className="space-y-4">
          {reviews.map((rev) => (
            <div
              key={rev._id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-sand-200 bg-white p-5 shadow-card md:flex-row md:items-center"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-full bg-forest-50 px-2.5 py-0.5 text-[11px] font-bold text-forest-700">
                    {rev.targetType}: {rev.targetId?.name || rev.targetId?.fullName || 'Target'}
                  </span>
                  <StatusBadge status={rev.moderationStatus} />
                  <RatingStars rating={rev.rating} />
                </div>
                <p className="text-sm text-forest-700">“{rev.comment}”</p>
                <p className="text-xs text-forest-500">
                  By {rev.user?.fullName} ({rev.user?.email}) ·{' '}
                  {new Date(rev.createdAt).toLocaleDateString()}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 shrink-0">
                {rev.moderationStatus !== 'published' && (
                  <button
                    type="button"
                    onClick={() => handleModerate(rev._id, 'published')}
                    className="inline-flex items-center gap-1 rounded-xl bg-teal-700 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Publish
                  </button>
                )}
                {rev.moderationStatus !== 'flagged' && (
                  <button
                    type="button"
                    onClick={() => handleModerate(rev._id, 'flagged')}
                    className="inline-flex items-center gap-1 rounded-xl bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700"
                  >
                    <Flag className="h-3.5 w-3.5" />
                    Flag
                  </button>
                )}
                {rev.moderationStatus !== 'hidden' && (
                  <button
                    type="button"
                    onClick={() => handleModerate(rev._id, 'hidden')}
                    className="inline-flex items-center gap-1 rounded-xl border border-sand-300 px-3 py-1.5 text-xs font-bold text-forest-700"
                  >
                    <EyeOff className="h-3.5 w-3.5" />
                    Hide
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(rev._id)}
                  className="inline-flex items-center gap-1 rounded-xl bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState icon={MessageSquare} title="No reviews in this view" />
      )}
    </div>
  );
}
