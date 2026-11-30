import { api } from "./client"

export async function fetchProducts({ limit = 12, skip = 0, signal } = {}) {
  const { data } = await api.get("/products", { params: { limit, skip }, signal })
  return data                  // { products, total, skip, limit }
}

export async function fetchProduct(id, { signal } = {}) {
  const { data } = await api.get(`/products/${id}`, { signal })
  return data
}

export async function fetchCategories({ signal } = {}) {
  const { data } = await api.get("/products/category-list", { signal })
  return data
}

export async function createProduct(product) {
  const { data } = await api.post("/products/add", product)
  return data
}

export async function fetchProductsByCategory(category, { limit = 12, skip = 0, signal } = {}) {
  const { data } = await api.get(`/products/category/${category}`, {
    params: { limit, skip },
    signal,
  })
  return data
}

// src/hooks/useProducts.js — React state around the service
export function useProducts({ limit, skip }) {
  const [state, setState] = useState({ status: "loading", data: null, error: null })

  useEffect(() => {
    const controller = new AbortController()
      fetchProducts({ limit, skip, signal: controller.signal })
      .then((data) => setState({ status: "success", data, error: null }))
      .catch((error) => {
        if (axios.isCancel(error)) return
        setState((s) => ({ ...s, status: "error", error }))
      })
    return () => controller.abort()
  }, [limit, skip])

  return state
}

// src/pages/ProductsPage.jsx — only UI concerns
function ProductsPage() {
  const { status, data, error } = useProducts({ limit: 12, skip: 0 })
  
}
export async function deleteProduct(id) {
  const { data } = await api.delete(`/products/${id}`)
  return data
}
