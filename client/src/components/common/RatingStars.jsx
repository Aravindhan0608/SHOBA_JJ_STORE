import { Star } from 'lucide-react';

export default function RatingStars({ rating = 0, reviews = 0 }) {
  const safeRating = typeof rating === 'number' && Number.isFinite(rating) ? rating : 0;
  const safeReviews = typeof reviews === 'number' && Number.isInteger(reviews) && reviews > 0 ? reviews : 0;

  return (
    <div className="flex items-center gap-1.5" aria-label={`Rated ${safeRating} out of 5`}>
      <div className="flex">
        {[1, 2, 3, 4, 5].map((n) => (
          <Star
            key={n}
            size={14}
            className={n <= Math.round(safeRating) ? 'fill-[#C9A244] text-[#C9A244]' : 'text-[#E3DCCD]'}
          />
        ))}
      </div>
      <span className="text-xs text-[#5B564E]">
        {safeRating.toFixed(1)}
        {safeReviews ? ` (${safeReviews})` : ''}
      </span>
    </div>
  );
}
