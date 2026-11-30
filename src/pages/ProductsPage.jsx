import { useEffect, useRef } from "react"
import { useSearchParams } from "react-router-dom"
import { useQueryClient } from "@tanstack/react-query"
import { productQueries, useProducts } from "../features/products/queries"
import ProductGrid from "../components/ProductGrid"
import Pagination from "../components/Pagination"
import ProductGridSkeleton from "../components/ProductGridSkeleton"
import RefreshingBadge from "../components/RefreshingBadge"
import ErrorMessage from "../components/ErrorMessage"

const PAGE_SIZE = 12

export default function ProductsPage() {
  const queryClient = useQueryClient()
  const headingRef = useRef(null)

  // Page lives in the URL: /?page=3
  const [searchParams, setSearchParams] = useSearchParams()
  const page = Math.max(1, Number(searchParams.get("page")) || 1)
  const skip = (page - 1) * PAGE_SIZE

  const { data, isPending, isError, error, isFetching, isPlaceholderData, refetch } =
    useProducts({ limit: PAGE_SIZE, skip })

  const totalPages = data ? Math.ceil(data.total / PAGE_SIZE) : 0

  // Prefetch the next page so "Next" feels instant
  useEffect(() => {
    if (!isPlaceholderData && page < totalPages) {
      queryClient.prefetchQuery(
        productQueries.list({ limit: PAGE_SIZE, skip: page * PAGE_SIZE })
      )
    }
  }, [page, totalPages, isPlaceholderData, queryClient])

  function goToPage(p) {
    setSearchParams({ page: p }) // pushes history, so Back works
    window.scrollTo({ top: 0, behavior: "smooth" })
    headingRef.current?.focus()  // tell keyboard / screen-reader users the content changed
  }

  if (isPending) return <ProductGridSkeleton count={PAGE_SIZE} />
  if (isError) return <ErrorMessage error={error} onRetry={refetch} />

  const from = skip + 1
  const to = Math.min(skip + PAGE_SIZE, data.total)

  return (
    <section aria-busy={isFetching}>
      <h1 ref={headingRef} tabIndex={-1} className="sr-only">
        Products
      </h1>

      <div className="mb-3 flex items-center justify-between text-sm text-gray-600">
        <p>
          Showing {from}–{to} of {data.total} products
        </p>
        {isFetching && <RefreshingBadge />}
      </div>

      <div className={isPlaceholderData ? "opacity-60 transition-opacity" : "transition-opacity"}>
        <ProductGrid products={data.products} />
      </div>

      <Pagination
        page={page}
        totalPages={totalPages}
        onPageChange={goToPage}
        disabled={isPlaceholderData}
      />
    </section>
  )
}