import { useState } from "react"
import { Link, useParams } from "react-router-dom"
import { useProduct, useMoreFromCategory } from "../features/products/queries"
import ProductGrid from "../components/ProductGrid"
import ProductGridSkeleton from "../components/ProductGridSkeleton"
import ErrorMessage from "../components/ErrorMessage"

export default function ProductDetailPage() {
  const { id } = useParams()
  const { data: product, isPending, isError, error, refetch } = useProduct(Number(id))
  const [selected, setSelected] = useState(0)

  // Dependent query: only runs once product.category is known
  const more = useMoreFromCategory(product?.category)

  if (isPending) return <ProductGridSkeleton count={1} />
  if (isError) return <ErrorMessage error={error} onRetry={refetch} />

  const discounted = (product.price * (1 - product.discountPercentage / 100)).toFixed(2)
  const images = product.images?.length ? product.images : [product.thumbnail]
  const related = more.data?.products.filter((p) => p.id !== product.id).slice(0, 4)

  return (
    <section>
      {/* keep the rest of your existing JSX from before (images, info, reviews) */}

      {related?.length > 0 && (
        <div className="mt-8">
          <h2 className="mb-2 text-lg font-bold">More from {product.category}</h2>
          <ProductGrid products={related} />
        </div>
      )}
    </section>
  )
}