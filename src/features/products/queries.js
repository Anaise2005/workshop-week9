import { queryOptions, useMutation, useQuery, useQueryClient, useInfiniteQuery  } from "@tanstack/react-query"
import * as api from "../../api/products"

export const productKeys = {
  all: ["products"],
  lists: () => [...productKeys.all, "list"],
  list: (filters) => [...productKeys.lists(), filters],
  detail: (id) => [...productKeys.all, "detail", id],
}

export const productQueries = {
  // filters = { category?, limit, skip }
  list: (filters) =>
    queryOptions({
      queryKey: productKeys.list(filters),
      queryFn: ({ signal }) =>
        filters.category
          ? api.fetchProductsByCategory(filters.category, {
              limit: filters.limit,
              skip: filters.skip,
              signal,
            })
          : api.fetchProducts({ limit: filters.limit, skip: filters.skip, signal }),
    }),

  detail: (id) =>
    queryOptions({
      queryKey: productKeys.detail(id),
      queryFn: ({ signal }) => api.fetchProduct(id, { signal }),
    }),

  categories: () =>
    queryOptions({
      queryKey: ["categories"],
      queryFn: ({ signal }) => api.fetchCategories({ signal }),
      staleTime: Infinity, // the category list basically never changes
    }),
}

export const useProducts = (filters) => useQuery(productQueries.list(filters))

export const useProduct = (id) =>
  useQuery({ ...productQueries.detail(id), enabled: id != null })

export const useCategories = () => useQuery(productQueries.categories())

// Dependent query: waits until we know the category
export const useMoreFromCategory = (category) =>
  useQuery({
    ...productQueries.list({ category, limit: 5, skip: 0 }),
    enabled: Boolean(category),
  })

  export const useInfiniteProducts = ({ category, limit = 12 } = {}) =>
  useInfiniteQuery({
    queryKey: [...productKeys.all, "infinite", { category, limit }],
    queryFn: ({ pageParam, signal }) =>
      category
        ? api.fetchProductsByCategory(category, { limit, skip: pageParam, signal })
        : api.fetchProducts({ limit, skip: pageParam, signal }),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      const next = lastPage.skip + lastPage.limit
      return next < lastPage.total ? next : undefined // undefined = no more pages
    },
  })

export function useCreateProduct() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: api.createProduct,
    onSuccess: (created) => {
      // DummyJSON doesn't save anything, so write the result into the cache
      const item = {
        description: "",
        category: "new",
        thumbnail: "https://dummyjson.com/image/300x300?text=New",
        discountPercentage: 0,
        rating: 0,
        ...created,
      }
      queryClient.setQueryData(productKeys.list({ limit: 12, skip: 0 }), (old) =>
        old ? { ...old, products: [item, ...old.products] } : old
      )
    },
  })
}