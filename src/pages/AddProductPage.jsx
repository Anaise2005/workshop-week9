import { Link } from "react-router-dom"
import { useCreateProduct } from "../features/products/queries"

export default function AddProductPage() {
  const mutation = useCreateProduct()

  function handleSubmit(e) {
    e.preventDefault()
    const form = e.currentTarget
    const values = Object.fromEntries(new FormData(form))
    mutation.mutate(
      { ...values, price: Number(values.price) },
      { onSuccess: () => form.reset() }
    )
  }

  return (
    <section className="mx-auto max-w-md rounded-md bg-white/60 p-6 shadow-sm">
      <h1 className="mb-4 text-xl font-bold">Add product</h1>

      <form onSubmit={handleSubmit} className="space-y-3">
        <input name="title" placeholder="Title" required className="w-full rounded border p-2" />
        <input name="price" type="number" step="0.01" placeholder="Price" required className="w-full rounded border p-2" />
        <textarea name="description" placeholder="Description" className="w-full rounded border p-2" />

        <button
          type="submit"
          disabled={mutation.isPending}
          className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
        >
          {mutation.isPending ? "Adding…" : "Add product"}
        </button>

        {mutation.isError && (
          <p role="alert" className="text-red-600">
            {mutation.error.userMessage || mutation.error.message}
          </p>
        )}
        {mutation.isSuccess && (
          <p role="status" className="text-green-700">
            Added “{mutation.data.title}”. <Link to="/" className="underline">See the list</Link>
          </p>
        )}
      </form>
    </section>
  )
}