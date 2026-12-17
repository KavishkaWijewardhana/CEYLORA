import { Star } from 'lucide-react';

export default function RatingStars({ rating = 0, reviewCount = null, size = 'sm' }) {
  const numericRating = Number(rating) || 0;
  const starClass = size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5';

  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="flex items-center gap-0.5 text-gold-500">
        {[1, 2, 3, 4, 5].map((index) => (
          <Star
            key={index}
            className={`${starClass} ${
              index <= Math.round(numericRating) ? 'fill-gold-400 text-gold-500' : 'text-sand-300'
            }`}
          />
        ))}
      </div>
      <span className="text-xs font-bold text-forest-800">
        {numericRating > 0 ? numericRating.toFixed(1) : 'New'}
      </span>
      {reviewCount !== null && (
        <span className="text-xs text-forest-500">({reviewCount})</span>
      )}
    </div>
  );
}
