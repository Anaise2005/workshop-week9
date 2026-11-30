import { useState } from "react"
import { useCategories, useProducts } from "../features/products/queries"
import ProductGrid from "../components/ProductGrid"
import ProductGridSkeleton from "../components/ProductGridSkeleton"
import RefreshingBadge from "../components/RefreshingBadge"
import ErrorMessage from "../components/ErrorMessage"

export default function CategoriesPage() {
  const [selected, setSelected] = useState("beauty")

  // These two run in parallel, no waterfall
  const categories = useCategories()
  const products = useProducts({ category: selected, limit: 12, skip: 0 })

  return (
    <>
      {categories.data && (
        <div className="mb-4 flex flex-wrap gap-2">
          {categories.data.map((c) => (
            <button
              key={c}
              onClick={() => setSelected(c)}
              className={`rounded-full border px-3 py-1 text-xs ${
                selected === c ? "bg-black text-white" : "bg-white/60"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      {products.isPending && <ProductGridSkeleton />}
      {products.isError && (
        <ErrorMessage error={products.error} onRetry={products.refetch} />
      )}
      {products.data && (
        <>
          {products.isFetching && <RefreshingBadge />}
          <ProductGrid products={products.data.products} />
        </>
      )}
    </>
  )
}