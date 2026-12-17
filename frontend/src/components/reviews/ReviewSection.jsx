import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Star, Edit3, Trash2, ImagePlus } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { reviewService } from '../../services/reviewService';
import { uploadService } from '../../services/uploadService';
import RatingStars from '../common/RatingStars';
import LazyImage from '../common/LazyImage';

export default function ReviewSection({ targetType, targetId, initialReviews = [], onUpdated }) {
  const { user, isAuthenticated } = useAuth();
  const [reviews, setReviews] = useState(initialReviews);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [photos, setPhotos] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  const myExistingReview = reviews.find((r) => String(r.user?._id) === String(user?._id));

  const handlePhotoUpload = async (e) => {
    const files = e.target.files;
    if (!files?.length) return;
    setUploading(true);
    try {
      const uploaded = await uploadService.uploadImages(files, 'reviews');
      setPhotos((prev) => [...prev, ...uploaded]);
      toast.success('Photo attached');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not upload photo');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmitting(true);
    try {
      if (editingId) {
        const res = await reviewService.updateReview(editingId, {
          rating,
          comment: comment.trim(),
          photos,
        });
        const updated = res.data?.review;
        setReviews((prev) => prev.map((r) => (r._id === editingId ? updated : r)));
        toast.success('Review updated');
        setEditingId(null);
      } else {
        const res = await reviewService.createReview({
          targetType,
          targetId,
          rating,
          comment: comment.trim(),
          photos,
        });
        if (res.data?.review) {
          setReviews((prev) => [res.data.review, ...prev]);
        }
        toast.success('Review published!');
      }
      setComment('');
      setRating(5);
      setPhotos([]);
      if (onUpdated) onUpdated();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not submit review');
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (rev) => {
    setEditingId(rev._id);
    setRating(rev.rating);
    setComment(rev.comment);
    setPhotos(rev.photos || []);
  };

  const handleDelete = async (reviewId) => {
    try {
      await reviewService.deleteReview(reviewId);
      setReviews((prev) => prev.filter((r) => r._id !== reviewId));
      toast.success('Review deleted');
      if (onUpdated) onUpdated();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not delete review');
    }
  };

  return (
    <section className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-bold text-forest-800">
          Reviews & Feedback ({reviews.length})
        </h3>
        {!isAuthenticated && (
          <Link to="/login" className="text-xs font-bold text-teal-700 hover:underline">
            Sign in to write a review
          </Link>
        )}
      </div>

      {isAuthenticated && (!myExistingReview || editingId) && (
        <form onSubmit={handleSubmit} className="mt-5 space-y-3 rounded-2xl bg-ivory-100 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-forest-700">
              {editingId ? 'Edit Your Review' : 'Write a Review'}
            </span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} stars`}
                  className="p-0.5"
                >
                  <Star
                    className={`h-5 w-5 ${
                      star <= rating ? 'fill-gold-400 text-gold-500' : 'text-sand-300'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <textarea
            rows={3}
            required
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={
              targetType === 'Hotel'
                ? 'Share your stay experience (requires a confirmed or completed booking)...'
                : 'Share your travel tips and experience...'
            }
            className="w-full rounded-xl border border-sand-300 bg-white p-3 text-sm text-forest-800 focus:border-teal-600 focus:outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-sand-300 bg-white px-3 py-1.5 text-xs font-semibold text-forest-700 hover:bg-sand-100">
              <ImagePlus className="h-3.5 w-3.5" />
              {uploading ? 'Uploading...' : 'Add Photos (Optional)'}
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>

            <div className="flex gap-2">
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setComment('');
                    setPhotos([]);
                  }}
                  className="btn-secondary px-3 py-1.5 text-xs"
                >
                  Cancel
                </button>
              )}
              <button type="submit" disabled={submitting} className="btn-primary px-4 py-2 text-xs">
                {submitting ? 'Submitting...' : editingId ? 'Save Edit' : 'Post Review'}
              </button>
            </div>
          </div>

          {photos.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {photos.map((p, idx) => (
                <LazyImage
                  key={idx}
                  src={p.url}
                  alt="Review upload"
                  maxWidth={160}
                  wrapperClassName="h-14 w-14 rounded-lg"
                  className="h-full w-full object-cover"
                />
              ))}
            </div>
          )}
        </form>
      )}

      {reviews.length ? (
        <div className="mt-5 space-y-4">
          {reviews.map((rev) => {
            const isOwn = String(rev.user?._id) === String(user?._id);
            return (
              <div
                key={rev._id}
                className="border-t border-sand-100 pt-4 first:border-t-0 first:pt-0"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-sm font-bold text-forest-800">
                      {rev.user?.fullName || 'Verified Traveler'}
                    </span>
                    <span className="ml-2 text-xs text-forest-500">
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <RatingStars rating={rev.rating} />
                    {isOwn && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEdit(rev)}
                          aria-label="Edit review"
                          className="text-forest-500 hover:text-teal-700"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(rev._id)}
                          aria-label="Delete review"
                          className="text-forest-500 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <p className="mt-1.5 text-sm text-forest-600">{rev.comment}</p>
                {rev.photos?.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {rev.photos.map((p, i) => (
                      <LazyImage
                        key={i}
                        src={p.url}
                        alt="Traveler upload"
                        maxWidth={160}
                        wrapperClassName="h-16 w-16 rounded-lg border border-sand-200"
                        className="h-full w-full object-cover"
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <p className="mt-4 text-sm text-forest-500">No reviews published yet.</p>
      )}
    </section>
  );
}
