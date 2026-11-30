import {
  queryOptions,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import * as api from "../../api/products"

// DummyJSON doesn't save changes. Set to true when you use a real API.
const API_PERSISTS = false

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
      staleTime: Infinity,
    }),
}

export const useProducts = (filters) =>
  useQuery({
    ...productQueries.list(filters),
    // Keep the previous page on screen, but not data from another category
    placeholderData: (prev, prevQuery) =>
      prevQuery?.queryKey[2]?.category === filters.category ? prev : undefined,
  })

export const useProduct = (id) =>
  useQuery({ ...productQueries.detail(id), enabled: id != null })

export const useCategories = () => useQuery(productQueries.categories())

// Dependent query: waits until the category is known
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
      return next < lastPage.total ? next : undefined
    },
  })

export function useCreateProduct() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: api.createProduct,
    onSuccess: (created) => {
      const item = {
        thumbnail: "https://dummyjson.com/image/300x300?text=New",
        description: "",
        category: "new",
        discountPercentage: 0,
        rating: 0,
        ...created,
      }
      // Show the new item on page 1 right away
      queryClient.setQueryData(productKeys.list({ limit: 12, skip: 0 }), (old) =>
        old
          ? {
              ...old,
              total: old.total + 1,
              products: [item, ...old.products].slice(0, old.limit),
            }
          : old
      )
      if (API_PERSISTS) queryClient.invalidateQueries({ queryKey: productKeys.lists() })
    },
  })
}

export function useDeleteProduct() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: api.deleteProduct,

    // Runs before the request: update the UI immediately
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: productKeys.lists() })
      const snapshots = queryClient.getQueriesData({ queryKey: productKeys.lists() })

      queryClient.setQueriesData({ queryKey: productKeys.lists() }, (old) =>
        old
          ? {
              ...old,
              total: old.total - 1,
              products: old.products.filter((p) => p.id !== id),
            }
          : old
      )
      return { snapshots } // saved for rollback
    },

    // Roll back if the request fails
    onError: (_err, _id, context) => {
      context?.snapshots.forEach(([key, data]) => queryClient.setQueryData(key, data))
    },

    // A real API: resync with the server whatever happened
    onSettled: () => {
      if (API_PERSISTS) queryClient.invalidateQueries({ queryKey: productKeys.lists() })
    },
  })
}