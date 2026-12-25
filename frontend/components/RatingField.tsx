import { StarIcon } from './StarIcon';
import { describeRating, RATINGS } from '@/lib/rating';
import { labelClass } from '@/lib/ui';

const optionClass =
  'relative cursor-pointer rounded-md transition-colors hover:bg-surface-muted has-focus-visible:ring-2 has-focus-visible:ring-focus';

interface RatingFieldProps {
  value: number | null;
  onChange: (value: number | null) => void;
}

export function RatingField({ value, onChange }: RatingFieldProps) {
  const renderRadio = (rating: number | null) => (
    <input
      type="radio"
      name="rating"
      checked={value === rating}
      onChange={() => onChange(rating)}
      className="sr-only"
    />
  );

  return (
    <fieldset>
      <legend className={labelClass}>Rating</legend>
      <div className="-ml-1.5 mt-1 flex flex-wrap items-center">
        {RATINGS.map((rating) => (
          <label key={rating} className={`${optionClass} p-1.5`}>
            {renderRadio(rating)}
            <StarIcon filled={value !== null && rating <= value} className="size-6" />
            <span className="sr-only">{describeRating(rating)}</span>
          </label>
        ))}
        <label
          className={`${optionClass} ml-1.5 px-2 py-1 text-sm text-ink-muted has-checked:bg-surface-muted has-checked:text-ink`}
        >
          {renderRadio(null)}
          Tanpa rating
        </label>
      </div>
    </fieldset>
  );
}
