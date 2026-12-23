export function SuccessAlert({ message }: { message: string }) {
  if (!message) return null;

  return (
    <p
      role="status"
      className="rounded-md border border-success-line bg-success-soft px-4 py-3 text-sm text-success-ink"
    >
      {message}
    </p>
  );
}
