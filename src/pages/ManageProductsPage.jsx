import { useEffect, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import {
  productQueries,
  useCreateProduct,
  useDeleteProduct,
  useProducts,
} from "../features/products/queries"
import Pagination from "../components/Pagination"

const LIMIT = 12

export default function ManageProductsPage() {
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)

  const { data, isPending, isError, error, isPlaceholderData, refetch } = useProducts({
    limit: LIMIT,
    skip: (page - 1) * LIMIT,
  })
  const create = useCreateProduct()
  const remove = useDeleteProduct()

  const totalPages = data ? Math.ceil(data.total / LIMIT) : 0

  // Prefetch the next page
  useEffect(() => {
    if (!isPlaceholderData && page < totalPages) {
      queryClient.prefetchQuery(productQueries.list({ limit: LIMIT, skip: page * LIMIT }))
    }
  }, [page, totalPages, isPlaceholderData, queryClient])

  function handleAdd(e) {
    e.preventDefault()
    const form = e.currentTarget
    const values = Object.fromEntries(new FormData(form))
    create.mutate(
      { title: values.title, price: Number(values.price) },
      { onSuccess: () => form.reset() }
    )
  }

  if (isPending) return <p className="p-8 text-center">Loading…</p>
  if (isError)
    return (
      <p className="p-8 text-center text-red-600">
        {error.message} <button onClick={refetch} className="underline">Retry</button>
      </p>
    )

  return (
    <section>
      <h1 className="mb-3 text-xl font-bold">Manage products</h1>

      <form onSubmit={handleAdd} className="mb-4 flex gap-2">
        <input name="title" placeholder="Title" required className="flex-1 rounded border p-2" />
        <input name="price" type="number" step="0.01" placeholder="Price" required className="w-28 rounded border p-2" />
        <button disabled={create.isPending} className="rounded bg-black px-4 text-white disabled:opacity-50">
          {create.isPending ? "Adding…" : "Add"}
        </button>
      </form>
      {create.isError && <p role="alert" className="mb-2 text-red-600">{create.error.message}</p>}

      <ul className={`divide-y rounded-md bg-white/60 ${isPlaceholderData ? "opacity-60" : ""}`}>
        {data.products.map((p) => (
          <li key={p.id} className="flex items-center gap-3 p-3">
            <img src={p.thumbnail} alt="" className="h-12 w-12 object-contain" />
            <div className="flex-1">
              <p className="text-sm font-bold">{p.title}</p>
              <p className="text-xs text-gray-600">${p.price}</p>
            </div>
            <button onClick={() => remove.mutate(p.id)} className="rounded border px-3 py-1 text-xs">
              Delete
            </button>
          </li>
        ))}
      </ul>
      {remove.isError && (
        <p role="alert" className="mt-2 text-red-600">Delete failed, the item was restored.</p>
      )}

      <Pagination
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        disabled={isPlaceholderData}
      />
    </section>
  )
}