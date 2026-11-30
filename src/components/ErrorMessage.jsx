export default function ErrorMessage({ error, onRetry }) {
  return (
    <div role="alert" className="p-8 text-center text-red-600">
      <p>{error?.userMessage || error?.message || "Error loading data"}</p>
      {onRetry && (
        <button onClick={onRetry} className="mt-3 rounded border px-3 py-1 text-sm">
          Try again
        </button>
      )}
    </div>
  )
}