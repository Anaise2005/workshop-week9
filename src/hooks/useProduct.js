import { useAsync } from "./useAsync"
import { fetchProducts, fetchProduct } from "../api/products"

export function useProducts({ limit, skip }) {
  return useAsync((signal) => fetchProducts({ limit, skip, signal }), [limit, skip])
}

export function useProduct(id) {
  return useAsync((signal) => fetchProduct(id, { signal }), [id])
}