import { Star, StarHalf } from "lucide-react";

export default function Stars({ rating, size = 15 }: { rating: number; size?: number }) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.4;
  return (
    <span className="inline-flex items-center gap-1.5" aria-label={`Rated ${rating.toFixed(1)} out of 5`}>
      <span aria-hidden className="inline-flex items-center gap-0.5 text-[var(--amber)]">
        {Array.from({ length: 5 }, (_, i) =>
          i < full ? (
            <Star key={i} size={size} fill="currentColor" strokeWidth={0} />
          ) : i === full && half ? (
            <span key={i} className="relative inline-flex">
              <Star size={size} className="opacity-30" fill="currentColor" strokeWidth={0} />
              <StarHalf size={size} fill="currentColor" strokeWidth={0} className="absolute inset-0" />
            </span>
          ) : (
            <Star key={i} size={size} className="opacity-30" fill="currentColor" strokeWidth={0} />
          ),
        )}
      </span>
      <span className="text-sm font-semibold">{rating.toFixed(1)}</span>
    </span>
  );
}
