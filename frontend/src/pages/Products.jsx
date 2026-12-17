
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
        const res = await api.get("/products/catalog", {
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
    "w-full rounded-none border border-[#E5D9CC] bg-[#FBF8F3] px-4 py-3 text-sm text-[#38271E] placeholder-[#B4A08C] outline-none transition focus:border-[#76543E] focus:ring-2 focus:ring-[#76543E]/10";

  return (
    <main className="min-h-screen bg-[#F4EDE3] text-[#38271E]">
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 lg:px-12">

        <header className="border-b border-[#DFD0BF] pb-8">
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#A58265]">
            The ShopSphere Collection
          </p>

          <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-serif text-4xl tracking-tight text-[#38271E] sm:text-5xl">
                Discover our collection.
              </h1>

              <p className="mt-3 text-sm text-[#806B59]">
                {pagination.total != null
                  ? `${pagination.total} carefully selected products`
                  : "Explore our full catalogue."}
              </p>
            </div>

            <span className="text-[10px] uppercase tracking-[0.2em] text-[#A58265]">
              Find something special
            </span>
          </div>
        </header>

        <div className="mt-8 flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A58265]" />

            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search our collection..."
              aria-label="Search products"
              className={`${inputCls} pl-11`}
            />
          </div>

          <button
            type="button"
            onClick={() => setShowFilters((s) => !s)}
            className="inline-flex items-center gap-2 border border-[#D9C3AC] px-4 text-xs font-semibold uppercase tracking-wider text-[#65452F] transition hover:bg-[#E9DCCB] lg:hidden"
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
            <div className="space-y-7 border border-[#E5D9CC] bg-[#FFFCF8] p-5 lg:sticky lg:top-6">

              <div>
                <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A58265]">
                  Refine your search
                </p>

                <label
                  htmlFor="category"
                  className="mb-3 block font-serif text-xl text-[#38271E]"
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

              <div className="border-t border-[#E9DED2] pt-6">
                <form onSubmit={applyPrice}>
                  <p className="mb-4 font-serif text-xl text-[#38271E]">
                    Price range
                  </p>

                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      step="100"
                      inputMode="decimal"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      placeholder="Min"
                      aria-label="Minimum price"
                      className={inputCls}
                    />

                    <span className="text-[#A58265]">–</span>

                    <input
                      type="number"
                      min="0"
                      step="100"
                      inputMode="decimal"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      placeholder="Max"
                      aria-label="Maximum price"
                      className={inputCls}
                    />
                  </div>

                  {priceError && (
                    <p className="mt-2 text-xs text-red-600">
                      {priceError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="mt-4 w-full bg-[#65452F] py-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-[#38271E]"
                  >
                    Apply price
                  </button>
                </form>
              </div>

              <div className="border-t border-[#E9DED2] pt-6">
                <button
                  type="button"
                  onClick={clearAll}
                  disabled={
                    !hasFilters &&
                    !searchText &&
                    !minPrice &&
                    !maxPrice
                  }
                  className="inline-flex w-full items-center justify-center gap-2 border border-[#D9C3AC] py-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#76543E] transition hover:bg-[#E9DCCB] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset filters
                </button>
              </div>

            </div>
          </aside>

          <section>

            {loading ? (
              <div className="flex items-center justify-center gap-3 py-32 text-[#806B59]">
                <Loader2 className="h-6 w-6 animate-spin text-[#A58265]" />
                <span className="text-sm">Discovering products...</span>
              </div>
            ) : error ? (
              <div
                role="alert"
                className="border border-red-200 bg-[#FFFCF8] p-10 text-center"
              >
                <AlertCircle className="mx-auto h-8 w-8 text-red-500" />

                <p className="mt-4 text-sm text-red-700">{error}</p>

                <button
                  type="button"
                  onClick={() => setReloadKey((k) => k + 1)}
                  className="mt-5 border border-[#D9C3AC] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#65452F] transition hover:bg-[#E9DCCB]"
                >
                  Try again
                </button>
              </div>
            ) : products.length === 0 ? (
              <div className="border border-[#E5D9CC] bg-[#FFFCF8] px-6 py-16 text-center">
                <PackageSearch className="mx-auto h-12 w-12 text-[#BCA58F]" />

                <h2 className="mt-5 font-serif text-2xl text-[#38271E]">
                  Nothing found just yet.
                </h2>

                <p className="mt-3 text-sm text-[#806B59]">
                  Try adjusting your search or exploring another category.
                </p>

                {hasFilters && (
                  <button
                    type="button"
                    onClick={clearAll}
                    className="mt-6 bg-[#65452F] px-7 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#38271E]"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="mb-6 flex items-center justify-between border-b border-[#DFD0BF] pb-4">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#806B59]">
                    Showing {products.length} products
                  </p>

                  {hasFilters && (
                    <button
                      type="button"
                      onClick={clearAll}
                      className="text-[10px] font-semibold uppercase tracking-wider text-[#76543E] underline underline-offset-4"
                    >
                      Clear all
                    </button>
                  )}
                </div>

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
                    className="mt-12 flex items-center justify-center gap-5 border-t border-[#DFD0BF] pt-8"
                  >
                    <button
                      type="button"
                      onClick={() => goToPage(applied.page - 1)}
                      disabled={applied.page <= 1}
                      className="inline-flex items-center gap-2 border border-[#D9C3AC] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#65452F] transition hover:bg-[#E9DCCB] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Prev
                    </button>

                    <span className="text-xs text-[#806B59]">
                      Page{" "}
                      <span className="font-semibold text-[#38271E]">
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
                      className="inline-flex items-center gap-2 border border-[#D9C3AC] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#65452F] transition hover:bg-[#E9DCCB] disabled:cursor-not-allowed disabled:opacity-40"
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
    </main>
  );
}
