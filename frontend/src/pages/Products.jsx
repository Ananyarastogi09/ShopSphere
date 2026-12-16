
import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Loader2,
  PackageSearch,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import api from "../services/api";
import ProductCard from "../components/ProductCard";
import {
  extractPagination,
  extractProducts,
  getErrorMessage,
  getProductId,
} from "../utils/helpers";

const LIMIT = 12;
const BASE_CATEGORIES = [
  "Electronics",
  "Audio",
  "Fashion",
  "Home",
  "Sports",
  "Beauty",
];

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();

  const applied = useMemo(() => {
    const rawPage = Number(searchParams.get("page"));
    const page =
      Number.isFinite(rawPage) && rawPage > 0
        ? Math.floor(rawPage)
        : 1;

    return {
      search: searchParams.get("search") || "",
      category: searchParams.get("category") || "",
      minPrice: searchParams.get("minPrice") || "",
      maxPrice: searchParams.get("maxPrice") || "",
      page,
    };
  }, [searchParams]);

  const [searchText, setSearchText] = useState(applied.search);
  const [minPrice, setMinPrice] = useState(applied.minPrice);
  const [maxPrice, setMaxPrice] = useState(applied.maxPrice);
  const [priceError, setPriceError] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: null,
    total: null,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [seenCategories, setSeenCategories] = useState([]);

  useEffect(() => {
    setSearchText(applied.search);
    setMinPrice(applied.minPrice);
    setMaxPrice(applied.maxPrice);
  }, [applied.search, applied.minPrice, applied.maxPrice]);

  const updateParams = useCallback(
    (changes) => {
      const next = new URLSearchParams(searchParams);

      Object.entries(changes).forEach(([key, value]) => {
        if (
          value === "" ||
          value == null ||
          (key === "page" && Number(value) === 1)
        ) {
          next.delete(key);
        } else {
          next.set(key, String(value));
        }
      });

      setSearchParams(next);
    },
    [searchParams, setSearchParams]
  );

  useEffect(() => {
    if (searchText.trim() === applied.search) return;

    const timer = setTimeout(() => {
      updateParams({
        search: searchText.trim(),
        page: 1,
      });
    }, 450);

    return () => clearTimeout(timer);
  }, [searchText, applied.search, updateParams]);

  useEffect(() => {
    const controller = new AbortController();

    const fetchProducts = async () => {
      setLoading(true);
      setError("");

      const params = {
        page: applied.page,
        limit: LIMIT,
      };

      if (applied.search) params.search = applied.search;
      if (applied.category) params.category = applied.category;
      if (applied.minPrice !== "") params.minPrice = applied.minPrice;
      if (applied.maxPrice !== "") params.maxPrice = applied.maxPrice;

      try {
        const res = await api.get("/products", {
          params,
          signal: controller.signal,
        });

        const list = extractProducts(res.data);

        setProducts(list);
        setPagination(
          extractPagination(res.data, applied.page, LIMIT)
        );

        setSeenCategories((previous) => {
          const found = list
            .map((product) => product.category)
            .filter(Boolean);

          return Array.from(new Set([...previous, ...found]));
        });
      } catch (err) {
        if (err.code === "ERR_CANCELED") return;

        setProducts([]);
        setError(getErrorMessage(err, "Could not load products."));
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => controller.abort();
  }, [applied, reloadKey]);

  const categories = useMemo(() => {
    const categorySet = new Set([
      ...BASE_CATEGORIES,
      ...seenCategories,
    ]);

    if (applied.category) {
      categorySet.add(applied.category);
    }

    return Array.from(categorySet).sort();
  }, [seenCategories, applied.category]);

  const applyPrice = (e) => {
    e.preventDefault();

    const min = minPrice.trim() === "" ? null : Number(minPrice);
    const max = maxPrice.trim() === "" ? null : Number(maxPrice);

    if (
      (min !== null && (!Number.isFinite(min) || min < 0)) ||
      (max !== null && (!Number.isFinite(max) || max < 0))
    ) {
      setPriceError("Prices must be valid positive numbers.");
      return;
    }

    if (min !== null && max !== null && min > max) {
      setPriceError("Minimum price cannot exceed maximum price.");
      return;
    }

    setPriceError("");

    updateParams({
      minPrice: min === null ? "" : String(min),
      maxPrice: max === null ? "" : String(max),
      page: 1,
    });
  };

  const clearAll = () => {
    setSearchText("");
    setMinPrice("");
    setMaxPrice("");
    setPriceError("");
    setShowFilters(false);
    setSearchParams({});
  };

  const hasFilters = Boolean(
    applied.search ||
    applied.category ||
    applied.minPrice ||
    applied.maxPrice
  );

  const totalPages =
    pagination.totalPages ??
    (products.length === LIMIT ? applied.page + 1 : applied.page);

  const goToPage = (page) => {
    if (page < 1 || page > totalPages) return;

    updateParams({ page });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const inputCls =
    "w-full rounded-xl border border-white/10 bg-slate-900/70 px-4 py-2.5 text-white placeholder-slate-500 outline-none transition focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20";

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <header>
          <h1 className="text-3xl font-bold text-white sm:text-4xl">
            All products
          </h1>

          <p className="mt-2 text-slate-400">
            {pagination.total != null
              ? `${pagination.total} products found`
              : "Explore our full catalogue."}
          </p>
        </header>

        <div className="mt-8 flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />

            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search products…"
              aria-label="Search products"
              className={`${inputCls} pl-11`}
            />
          </div>

          <button
            type="button"
            onClick={() => setShowFilters((s) => !s)}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 text-sm font-medium text-white transition hover:border-cyan-400/50 lg:hidden"
          >
            {showFilters ? (
              <X className="h-4 w-4" />
            ) : (
              <SlidersHorizontal className="h-4 w-4" />
            )}
            Filters
          </button>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
          <aside className={`${showFilters ? "block" : "hidden"} lg:block`}>
            <div className="space-y-6 rounded-2xl border border-white/10 bg-slate-900/60 p-5 lg:sticky lg:top-6">
              <div>
                <label
                  htmlFor="category"
                  className="mb-2 block text-sm font-semibold text-white"
                >
                  Category
                </label>

                <select
                  id="category"
                  value={applied.category}
                  onChange={(e) =>
                    updateParams({
                      category: e.target.value,
                      page: 1,
                    })
                  }
                  className={inputCls}
                >
                  <option value="">All categories</option>

                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <form onSubmit={applyPrice}>
                <p className="mb-2 text-sm font-semibold text-white">
                  Price range
                </p>

                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    step="any"
                    inputMode="decimal"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    placeholder="Min"
                    aria-label="Minimum price"
                    className={inputCls}
                  />

                  <span className="text-slate-500">–</span>

                  <input
                    type="number"
                    min="0"
                    step="any"
                    inputMode="decimal"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    placeholder="Max"
                    aria-label="Maximum price"
                    className={inputCls}
                  />
                </div>

                {priceError && (
                  <p className="mt-2 text-xs text-red-400">
                    {priceError}
                  </p>
                )}

                <button
                  type="submit"
                  className="mt-3 w-full rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 py-2.5 text-sm font-semibold text-white transition hover:from-cyan-400 hover:to-blue-500"
                >
                  Apply price
                </button>
              </form>

              <button
                type="button"
                onClick={clearAll}
                disabled={
                  !hasFilters &&
                  !searchText &&
                  !minPrice &&
                  !maxPrice
                }
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 py-2.5 text-sm text-slate-300 transition hover:border-cyan-400/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                <RotateCcw className="h-4 w-4" />
                Reset filters
              </button>
            </div>
          </aside>

          <section>
            {loading ? (
              <div className="flex items-center justify-center gap-3 py-24 text-slate-400">
                <Loader2 className="h-6 w-6 animate-spin text-cyan-400" />
                Loading products…
              </div>
            ) : error ? (
              <div
                role="alert"
                className="rounded-2xl border border-red-500/30 bg-red-500/10 p-8 text-center"
              >
                <AlertCircle className="mx-auto h-8 w-8 text-red-400" />

                <p className="mt-3 text-red-300">{error}</p>

                <button
                  type="button"
                  onClick={() => setReloadKey((k) => k + 1)}
                  className="mt-4 rounded-xl border border-red-400/40 px-5 py-2 text-sm text-red-200 transition hover:bg-red-500/10"
                >
                  Try again
                </button>
              </div>
            ) : products.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-12 text-center">
                <PackageSearch className="mx-auto h-12 w-12 text-slate-600" />

                <h2 className="mt-4 text-xl font-semibold text-white">
                  No products found
                </h2>

                <p className="mt-2 text-slate-400">
                  Try adjusting your search or filters.
                </p>

                {hasFilters && (
                  <button
                    type="button"
                    onClick={clearAll}
                    className="mt-5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-2.5 text-sm font-semibold text-white"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {products.map((product) => (
                    <ProductCard
                      key={getProductId(product)}
                      product={product}
                    />
                  ))}
                </div>

                {totalPages > 1 && (
                  <nav
                    aria-label="Pagination"
                    className="mt-10 flex items-center justify-center gap-4"
                  >
                    <button
                      type="button"
                      onClick={() => goToPage(applied.page - 1)}
                      disabled={applied.page <= 1}
                      className="inline-flex items-center gap-1 rounded-xl border border-white/10 px-4 py-2 text-sm text-white transition hover:border-cyan-400/50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Prev
                    </button>

                    <span className="text-sm text-slate-400">
                      Page{" "}
                      <span className="font-semibold text-white">
                        {applied.page}
                      </span>
                      {pagination.totalPages
                        ? ` of ${pagination.totalPages}`
                        : ""}
                    </span>

                    <button
                      type="button"
                      onClick={() => goToPage(applied.page + 1)}
                      disabled={
                        pagination.totalPages != null
                          ? applied.page >= pagination.totalPages
                          : products.length < LIMIT
                      }
                      className="inline-flex items-center gap-1 rounded-xl border border-white/10 px-4 py-2 text-sm text-white transition hover:border-cyan-400/50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </nav>
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
