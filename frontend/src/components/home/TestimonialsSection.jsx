import { Quote } from 'lucide-react';
import RatingStars from '../common/RatingStars';
import LazyImage from '../common/LazyImage';

export default function TestimonialsSection({ testimonials = [] }) {
  if (!testimonials.length) return null;

  return (
    <section className="py-16 bg-ivory-200/60">
      <div className="container-page">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-700">
            Verified Traveler Voices
          </p>
              <h2 className="mt-1.5 font-serif text-3xl font-medium tracking-tight text-[#20392C] sm:text-4xl">
            Stories From Across the Island
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {testimonials.slice(0, 3).map((review) => (
            <div
              key={review._id}
              className="flex flex-col justify-between rounded-2xl border border-sand-200 bg-white p-6 shadow-card"
            >
              <div>
                <Quote className="h-7 w-7 text-gold-400" />
                <div className="mt-3">
                  <RatingStars rating={review.rating} />
                </div>
                <p className="mt-3 text-sm leading-relaxed text-forest-700">
                  “{review.comment}”
                </p>
              </div>

              <div className="mt-6 flex items-center gap-3 border-t border-sand-100 pt-4">
                <LazyImage
                  src={
                    review.user?.avatar?.url ||
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=75'
                  }
                  alt={review.user?.fullName || 'Traveler'}
                  maxWidth={150}
                  wrapperClassName="h-10 w-10 shrink-0 rounded-full"
                  className="h-full w-full object-cover"
                />
                <div>
                  <p className="text-sm font-bold text-forest-800">
                    {review.user?.fullName || 'Verified Traveler'}
                  </p>
                  <p className="text-xs text-forest-500">
                    {review.user?.country || 'International Guest'} · {review.targetType}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
