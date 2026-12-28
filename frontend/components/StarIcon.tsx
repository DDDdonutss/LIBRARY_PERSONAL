interface StarIconProps {
  filled: boolean;
  className: string;
}

export function StarIcon({ filled, className }: StarIconProps) {
  const colorClass = filled ? 'fill-rating stroke-rating' : 'fill-none stroke-ink-faint';

  return (
    <svg
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      strokeLinejoin="round"
      aria-hidden
      className={`${className} ${colorClass}`}
    >
      <path d="M12 3.1l2.47 6.2 6.66.43-5.14 4.27 1.65 6.47L12 16.9l-5.64 3.57L8.01 14 2.87 9.73l6.66-.43z" />
    </svg>
  );
}
