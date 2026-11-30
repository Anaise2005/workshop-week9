import { Routes, Route, NavLink } from "react-router-dom"
import ProductsPage from "./pages/ProductsPage"
import CategoriesPage from "./pages/CategoriesPage"
import ProductDetailPage from "./pages/ProductDetailPage"
import AddProductPage from "./pages/AddProductPage"
import ProductFeedPage from "./pages/ProductFeedPage"
import ManageProductsPage from "./pages/ManageProductsPage"


const linkClass = ({ isActive }) =>
  `font-bold hover:underline ${isActive ? "text-black" : "text-gray-700"}`

export default function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-sky-100">
      <header className="mx-auto max-w-5xl px-4 pt-4">
        <nav className="flex items-center gap-2 text-lg">
          <NavLink to="/" end className={linkClass}>Products</NavLink>
          <span className="text-gray-500">|</span>
          <NavLink to="/categories" className={linkClass}>Categories</NavLink>
        </nav>
      </header>

      <main className="mx-auto max-w-5xl p-4">
        <Routes>
          <Route path="/" element={<ProductsPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/products/new" element={<AddProductPage />} />
          <Route path="/feed" element={<ProductFeedPage />} />
          <Route path="/manage" element={<ManageProductsPage />} />
        </Routes>
      </main>
    </div>
  )
}