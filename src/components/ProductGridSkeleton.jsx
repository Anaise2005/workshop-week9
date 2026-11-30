export default function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-4 gap-4">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="animate-pulse rounded-md bg-white/60 p-3">
          <div className="h-40 rounded bg-gray-200" />
          <div className="mt-3 h-4 w-3/4 rounded bg-gray-200" />
          <div className="mt-2 h-3 w-full rounded bg-gray-200" />
          <div className="mt-2 h-3 w-1/2 rounded bg-gray-200" />
        </div>
      ))}
    </div>
  )
}