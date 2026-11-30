import { Link } from "react-router-dom"

export default function ProductCard({ product }) {
  const { id, title, description, category, thumbnail, price, discountPercentage, rating } = product
  const discounted = (price * (1 - discountPercentage / 100)).toFixed(2)

  return (
    <Link
      to={`/products/${id}`}
      className="flex flex-col rounded-md bg-white/60 p-3 shadow-sm transition hover:shadow-md"
    >
      <img src={thumbnail} alt={title} className="h-40 w-full object-contain" />

      <h2 className="mt-2 text-sm font-bold leading-snug">{title}</h2>
      <p className="mt-1 line-clamp-3 text-xs text-gray-600">{description}</p>
      <p className="text-xs text-gray-600">{category}</p>

      <div className="mt-auto flex items-center justify-between pt-2 text-xs">
        <div className="flex gap-2">
          <span className="text-gray-500 line-through">${price}</span>
          <span className="font-bold text-green-600">${discounted}</span>
        </div>
        <span className="text-gray-500">Rating: {rating}</span>
      </div>
    </Link>
  )
}