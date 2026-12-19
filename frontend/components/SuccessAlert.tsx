export function SuccessAlert({ message }: { message: string }) {
  if (!message) return null;

  return (
    <p
      role="status"
      className="rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
    >
      {message}
    </p>
  );
}
