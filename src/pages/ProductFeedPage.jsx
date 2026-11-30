import { useEffect, useState } from "react"
import { useInfiniteProducts } from "../features/products/queries"
import { useInView } from "../hooks/useInView"
import ProductGrid from "../components/ProductGrid"
import ProductGridSkeleton from "../components/ProductGridSkeleton"
import ErrorMessage from "../components/ErrorMessage"

const LIMIT = 12

export default function ProductFeedPage() {
  const [autoLoad, setAutoLoad] = useState(false)

  const {
    data, status, error, refetch,
    fetchNextPage, hasNextPage, isFetchingNextPage,
  } = useInfiniteProducts({ limit: LIMIT })

  // Invisible sentinel at the bottom; start loading 400px before it appears
  const [sentinelRef, inView] = useInView({ rootMargin: "400px" })

  useEffect(() => {
    if (autoLoad && inView && hasNextPage && !isFetchingNextPage) fetchNextPage()
  }, [autoLoad, inView, hasNextPage, isFetchingNextPage, fetchNextPage])

  if (status === "pending") return <ProductGridSkeleton count={LIMIT} />
  if (status === "error") return <ErrorMessage error={error} onRetry={refetch} />

  const products = data.pages.flatMap((p) => p.products) // pages → one flat list
  const total = data.pages[0].total

  return (
    <section>
      <div className="mb-3 flex items-center justify-between text-sm text-gray-600">
        <p>
          Showing {products.length} of {total} products
        </p>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={autoLoad}
            onChange={(e) => setAutoLoad(e.target.checked)}
          />
          Auto-load on scroll
        </label>
      </div>

      <ProductGrid products={products} />

      {/* Screen readers hear when new items arrive */}
      <p role="status" aria-live="polite" className="sr-only">
        {products.length} products loaded
      </p>

      {autoLoad && <div ref={sentinelRef} aria-hidden="true" />}

      <div className="mt-6 text-center">
        {hasNextPage ? (
          <button
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            className="rounded bg-black px-5 py-2 text-white disabled:opacity-50"
          >
            {isFetchingNextPage ? "Loading…" : "Load more"}
          </button>
        ) : (
          <p className="text-gray-500">You've seen all {products.length} products.</p>
        )}
      </div>
    </section>
  )
}