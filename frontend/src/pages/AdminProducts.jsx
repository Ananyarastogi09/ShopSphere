
import { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Loader2,
  Package,
  Search,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import api from "../services/api";

const CATEGORIES = [
  "Audio",
  "Beauty",
  "Electronics",
  "Fashion",
  "Home",
  "Sports",
  "Fragrances",
  "Furniture",
];

const EMPTY_FORM = {
  name: "",
  description: "",
  price: "",
  category: "Electronics",
  brand: "",
  images: "",
  stock: "",
};

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/products", {
        params: { limit: 50 },
      });
      setProducts(data.products || []);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch products.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const filteredProducts = products.filter((product) =>
    `${product.name} ${product.brand} ${product.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const openEditForm = (product) => {
    setEditingId(product._id);
    setForm({
      name: product.name || "",
      description: product.description || "",
      price: product.price ?? "",
      category: product.category || "Electronics",
      brand: product.brand || "",
      images: product.images?.join("\n") || "",
      stock: product.stock ?? "",
    });
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const images = form.images
      .split("\n")
      .map((image) => image.trim())
      .filter(Boolean);

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      category: form.category,
      brand: form.brand.trim(),
      images,
      stock: Number(form.stock),
    };

    if (
      !payload.name ||
      !payload.description ||
      !payload.brand ||
      form.price === "" ||
      form.stock === "" ||
      !Number.isFinite(payload.price) ||
      !Number.isFinite(payload.stock) ||
      payload.price < 0 ||
      payload.stock < 0
    ) {
      setError("Please enter valid values in all required fields.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        setSuccess("Product updated successfully.");
      } else {
        await api.post("/products", payload);
        setSuccess("Product added successfully.");
      }

      setShowForm(false);
      setForm(EMPTY_FORM);
      setEditingId(null);
      await fetchProducts();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save product.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    try {
      setError("");
      await api.delete(`/products/${id}`);
      setSuccess("Product deactivated successfully.");
      await fetchProducts();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete product.");
    }
  };

  return (
    <div className="min-h-screen bg-[#F4EDE3] px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#A58265]">
              Store Management
            </p>
            <h1 className="text-3xl font-bold text-[#38271E] sm:text-4xl">
              Manage Products
            </h1>
            <p className="mt-2 text-sm text-[#806B5B]">
              Add, edit and manage your store products.
            </p>
          </div>

          <button
            onClick={openAddForm}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#65452F] px-5 py-3 font-semibold text-white transition hover:bg-[#38271E]"
          >
            <Plus size={19} />
            Add Product
          </button>
        </div>

        {success && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            <CheckCircle2 size={18} />
            {success}
          </div>
        )}

        {error && !showForm && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        <div className="mb-6 flex items-center gap-3 rounded-xl border border-[#E5D7C8] bg-white px-4 py-3">
          <Search className="text-[#A58265]" size={19} />
          <input
            type="text"
            placeholder="Search products, brands or categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent text-sm text-[#38271E] outline-none placeholder:text-[#A89585]"
          />
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-[#65452F]" size={32} />
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="rounded-2xl border border-[#E5D7C8] bg-white py-16 text-center">
            <Package className="mx-auto mb-3 text-[#A58265]" size={38} />
            <p className="font-semibold text-[#38271E]">
              No products found
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-[#E5D7C8] bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left">
                <thead className="bg-[#EDE1D3] text-xs uppercase tracking-wider text-[#65452F]">
                  <tr>
                    <th className="px-5 py-4">Product</th>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Price</th>
                    <th className="px-5 py-4">Stock</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#F0E7DE]">
                  {filteredProducts.map((product) => (
                    <tr key={product._id} className="hover:bg-[#FCF9F5]">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {product.images?.[0] ? (
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              className="h-12 w-12 rounded-lg border border-[#E5D7C8] object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#F4EDE3]">
                              <Package className="text-[#A58265]" size={20} />
                            </div>
                          )}

                          <div>
                            <p className="font-semibold text-[#38271E]">
                              {product.name}
                            </p>
                            <p className="text-xs text-[#9A8675]">
                              {product.brand}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm text-[#65452F]">
                        {product.category}
                      </td>

                      <td className="px-5 py-4 text-sm font-semibold text-[#38271E]">
                        ₹{Number(product.price).toLocaleString("en-IN")}
                      </td>

                      <td className="px-5 py-4 text-sm text-[#65452F]">
                        {product.stock}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => openEditForm(product)}
                            title="Edit product"
                            className="rounded-lg border border-[#E5D7C8] p-2 text-[#65452F] transition hover:bg-[#F4EDE3]"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            onClick={() => handleDelete(product._id)}
                            title="Delete product"
                            className="rounded-lg border border-red-100 p-2 text-red-600 transition hover:bg-red-50"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
            <div className="my-auto w-full max-w-2xl rounded-2xl bg-[#FFFCF8] p-6 shadow-2xl sm:p-8">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-2xl font-bold text-[#38271E]">
                  {editingId ? "Edit Product" : "Add Product"}
                </h2>

                <button
                  onClick={() => setShowForm(false)}
                  className="rounded-lg p-2 text-[#806B5B] hover:bg-[#F4EDE3]"
                >
                  <X size={21} />
                </button>
              </div>

              {error && (
                <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-sm font-medium text-[#65452F]">
                      Product Name *
                    </label>
                    <input
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-[#E5D7C8] bg-white px-4 py-3 text-sm outline-none focus:border-[#A58265]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-sm font-medium text-[#65452F]">
                      Description *
                    </label>
                    <textarea
                      name="description"
                      value={form.description}
                      onChange={handleChange}
                      required
                      rows={3}
                      className="w-full rounded-xl border border-[#E5D7C8] bg-white px-4 py-3 text-sm outline-none focus:border-[#A58265]"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-[#65452F]">
                      Price (₹) *
                    </label>
                    <input
                      type="number"
                      name="price"
                      value={form.price}
                      onChange={handleChange}
                      min="0"
                      step="0.01"
                      required
                      className="w-full rounded-xl border border-[#E5D7C8] bg-white px-4 py-3 text-sm outline-none focus:border-[#A58265]"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-[#65452F]">
                      Stock *
                    </label>
                    <input
                      type="number"
                      name="stock"
                      value={form.stock}
                      onChange={handleChange}
                      min="0"
                      step="1"
                      required
                      className="w-full rounded-xl border border-[#E5D7C8] bg-white px-4 py-3 text-sm outline-none focus:border-[#A58265]"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-[#65452F]">
                      Brand *
                    </label>
                    <input
                      name="brand"
                      value={form.brand}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-[#E5D7C8] bg-white px-4 py-3 text-sm outline-none focus:border-[#A58265]"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-[#65452F]">
                      Category *
                    </label>
                    <select
                      name="category"
                      value={form.category}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-[#E5D7C8] bg-white px-4 py-3 text-sm outline-none focus:border-[#A58265]"
                    >
                      {CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-sm font-medium text-[#65452F]">
                      Image URLs
                    </label>
                    <textarea
                      name="images"
                      value={form.images}
                      onChange={handleChange}
                      rows={3}
                      placeholder="Enter one image URL per line"
                      className="w-full rounded-xl border border-[#E5D7C8] bg-white px-4 py-3 text-sm outline-none focus:border-[#A58265]"
                    />
                  </div>
                </div>

                <div className="flex flex-col-reverse gap-3 pt-3 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="rounded-xl border border-[#DCCBBB] px-5 py-3 text-sm font-semibold text-[#65452F] hover:bg-[#F4EDE3]"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#65452F] px-6 py-3 text-sm font-semibold text-white hover:bg-[#38271E] disabled:opacity-60"
                  >
                    {saving && <Loader2 size={17} className="animate-spin" />}
                    {editingId ? "Update Product" : "Save Product"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminProducts;
