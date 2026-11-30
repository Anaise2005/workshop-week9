import { useEffect, useState } from "react"
import axios from "axios"

const LIMIT = 12

export default function ManageProductsPage() {
  const [products, setProducts] = useState([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [title, setTitle] = useState("")
  const [price, setPrice] = useState("")
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  // Fetch the list
  useEffect(() => {
    setLoading(true)
    axios
      .get("https://dummyjson.com/products", {
        params: { limit: LIMIT, skip: (page - 1) * LIMIT },
      })
      .then((res) => {
        setProducts(res.data.products)
        setTotal(res.data.total)
        setLoading(false)
      })
      .catch((err) => {
        setError(err.message)
        setLoading(false)
      })
  }, [page])

  // Derived value stored in state, kept in sync by a second effect
  useEffect(() => {
    setTotalPages(Math.ceil(total / LIMIT))
  }, [total])

  function handleAdd(e) {
    e.preventDefault()
    setSaving(true)
    axios
      .post("https://dummyjson.com/products/add", { title, price: Number(price) })
      .then((res) => {
        setProducts([{ thumbnail: "", ...res.data }, ...products])
        setTotal(total + 1)
        setTitle("")
        setPrice("")
        setSaving(false)
      })
      .catch((err) => {
        setError(err.message)
        setSaving(false)
      })
  }

  function handleDelete(id) {
    setDeletingId(id)
    axios
      .delete(`https://dummyjson.com/products/${id}`)
      .then(() => {
        setProducts(products.filter((p) => p.id !== id))
        setTotal(total - 1)
        setDeletingId(null)
      })
      .catch((err) => {
        setError(err.message)
        setDeletingId(null)
      })
  }

  if (loading) return <p className="p-8 text-center">Loading…</p>
  if (error) return <p className="p-8 text-center text-red-600">{error}</p>

  return (
    <section>
      <h1 className="mb-3 text-xl font-bold">Manage products</h1>

      <form onSubmit={handleAdd} className="mb-4 flex gap-2">
        <input value={title} onChange={(e) => setTitle(e.target.value)}
          placeholder="Title" required className="flex-1 rounded border p-2" />
        <input value={price} onChange={(e) => setPrice(e.target.value)}
          type="number" step="0.01" placeholder="Price" required className="w-28 rounded border p-2" />
        <button disabled={saving} className="rounded bg-black px-4 text-white disabled:opacity-50">
          {saving ? "Adding…" : "Add"}
        </button>
      </form>

      <ul className="divide-y rounded-md bg-white/60">
        {products.map((p) => (
          <li key={p.id} className="flex items-center gap-3 p-3">
            <img src={p.thumbnail} alt="" className="h-12 w-12 object-contain" />
            <div className="flex-1">
              <p className="text-sm font-bold">{p.title}</p>
              <p className="text-xs text-gray-600">${p.price}</p>
            </div>
            <button
              onClick={() => handleDelete(p.id)}
              disabled={deletingId === p.id}
              className="rounded border px-3 py-1 text-xs disabled:opacity-40"
            >
              {deletingId === p.id ? "Deleting…" : "Delete"}
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex items-center justify-center gap-3">
        <button disabled={page === 1} onClick={() => setPage(page - 1)} className="rounded border px-3 py-1 disabled:opacity-40">Prev</button>
        <span>Page {page} of {totalPages}</span>
        <button disabled={page === totalPages} onClick={() => setPage(page + 1)} className="rounded border px-3 py-1 disabled:opacity-40">Next</button>
      </div>
    </section>
  )
}