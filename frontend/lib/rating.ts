export const RATINGS: readonly number[] = [1, 2, 3, 4, 5];

export function describeRating(rating: number): string {
  return `${rating} dari ${RATINGS.length}`;
}
