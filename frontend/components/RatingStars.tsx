import { StarIcon } from './StarIcon';
import { describeRating, RATINGS } from '@/lib/rating';

export function RatingStars({ rating }: { rating: number }) {
  return (
    <span className="relative inline-flex align-middle">
      {RATINGS.map((star) => (
        <StarIcon key={star} filled={star <= rating} className="size-4" />
      ))}
      <span className="sr-only">{describeRating(rating)}</span>
    </span>
  );
}
