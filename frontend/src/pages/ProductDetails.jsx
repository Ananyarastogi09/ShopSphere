
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ImageOff,
  Loader2,
  Minus,
  Plus,
  ShoppingCart,
  Star,
  XCircle,
} from "lucide-react";
import api from "../services/api";
import {
  addToCart,
  extractProduct,
  formatPrice,
  getErrorMessage,
  getProductImages,
} from "../utils/helpers";

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const addedTimerRef = useRef(null);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");
    setProduct(null);
    setActiveImage(0);
    setQuantity(1);
    setAdded(false);

    (async () => {
      try {
        let p;

        if (String(id).startsWith("external-")) {
          const res = await api.get("/products/external", {
            signal: controller.signal,
          });

          const products = res.data?.products || [];

          p = products.find(
            (item) => String(item._id) === String(id)
          );
        } else {
          const res = await api.get(`/products/${id}`, {
            signal: controller.signal,
          });

          p = extractProduct(res.data);
        }

        if (!p || typeof p !== "object" || !p.name) {
          throw new Error("Product not found.");
        }

        setProduct(p);
      } catch (err) {
        if (err.code === "ERR_CANCELED") return;

        setError(
          err.response?.status === 404
            ? "This product could not be found."
            : getErrorMessage(err, "Could not load this product.")
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();

    return () => controller.abort();
  }, [id]);

  useEffect(() => {
    return () => {
      if (addedTimerRef.current) {
        clearTimeout(addedTimerRef.current);
      }
    };
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center gap-3 bg-[#F4EDE3] text-[#806B59]">
        <Loader2 className="h-6 w-6 animate-spin text-[#A58265]" />
        <span className="text-sm">Loading product...</span>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4EDE3] px-4">
        <div
          role="alert"
          className="max-w-md border border-[#E5D9CC] bg-[#FFFCF8] p-8 text-center"
        >
          <AlertCircle className="mx-auto h-10 w-10 text-red-500" />

          <p className="mt-4 text-sm text-[#806B59]">
            {error || "Product not found."}
          </p>

          <Link
            to="/products"
            className="mt-6 inline-flex items-center gap-2 bg-[#65452F] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#38271E]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to products
          </Link>
        </div>
      </div>
    );
  }

  const isDemo = product.source === "external";
  const images = getProductImages(product);
  const stock = Number(product.stock);
  const hasStockInfo = Number.isFinite(stock);
  const inStock = isDemo ? false : !hasStockInfo || stock > 0;
  const maxQty = hasStockInfo ? Math.max(stock, 1) : 99;

  const rating = Number(
    product.rating?.rate ?? product.ratings ?? 0
  );

  const price = isDemo
    ? new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(product.price)
    : formatPrice(product.price);

  const changeQty = (delta) => {
    setQuantity((q) => Math.min(Math.max(1, q + delta), maxQty));
  };

  const handleAdd = () => {
    if (isDemo) return;

    const success = addToCart(product, quantity);

    if (!success) return;

    setAdded(true);

    if (addedTimerRef.current) {
      clearTimeout(addedTimerRef.current);
    }

    addedTimerRef.current = setTimeout(() => {
      setAdded(false);
      addedTimerRef.current = null;
    }, 2000);
  };

  const handleBuyNow = () => {
    if (isDemo) return;

    const success = addToCart(product, quantity);

    if (!success) return;

    navigate("/cart");
  };

  return (
    <main className="min-h-screen bg-[#F4EDE3] text-[#38271E]">
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 lg:px-12">

        <div className="mb-8 flex items-center justify-between border-b border-[#DFD0BF] pb-5">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#76543E] transition hover:text-[#A58265]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to collection
          </Link>

          <span className="hidden text-[10px] uppercase tracking-[0.2em] text-[#A58265] sm:block">
            ShopSphere / Product details
          </span>
        </div>

        <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-16">

          <section>
            <div className="flex aspect-square items-center justify-center overflow-hidden border border-[#E5D9CC] bg-[#FFFCF8]">
              {images[activeImage] ? (
                <img
                  src={images[activeImage]}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <ImageOff className="h-16 w-16 text-[#BCA58F]" />
              )}
            </div>

            {images.length > 1 && (
              <div className="mt-4 grid grid-cols-5 gap-3">
                {images.map((src, i) => (
                  <button
                    key={src + i}
                    type="button"
                    onClick={() => setActiveImage(i)}
                    aria-label={`View image ${i + 1}`}
                    aria-pressed={i === activeImage}
                    className={`aspect-square overflow-hidden border-2 transition ${
                      i === activeImage
                        ? "border-[#76543E]"
                        : "border-[#E5D9CC] hover:border-[#A58265]"
                    }`}
                  >
                    <img
                      src={src}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </section>

          <section className="lg:sticky lg:top-8">
            {product.category && (
              <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#A58265]">
                {product.category}
              </p>
            )}

            <h1 className="mt-4 font-serif text-4xl leading-tight text-[#38271E] sm:text-5xl">
              {product.name}
            </h1>

            {product.brand && (
              <p className="mt-3 text-sm text-[#806B59]">
                By{" "}
                <span className="font-medium text-[#65452F]">
                  {product.brand}
                </span>
              </p>
            )}

            {rating > 0 && (
              <div className="mt-5 flex items-center gap-2 text-[#A58265]">
                <Star className="h-4 w-4 fill-current" />
                <span className="text-sm font-semibold text-[#65452F]">
                  {rating.toFixed(1)}
                </span>
                <span className="text-xs text-[#A18A74]">
                  {isDemo && product.rating?.count
                    ? `(${product.rating.count} ratings)`
                    : "Customer rating"}
                </span>
              </div>
            )}

            <div className="mt-7 border-y border-[#DFD0BF] py-6">
              <p className="font-serif text-4xl text-[#65452F]">
                {price}
              </p>

              <div className="mt-5">
                {isDemo ? (
                  <span className="inline-flex items-center gap-2 text-xs font-medium text-[#A58265]">
                    <AlertCircle className="h-4 w-4" />
                    Demo product — not available for purchase
                  </span>
                ) : inStock ? (
                  <span className="inline-flex items-center gap-2 text-xs font-medium text-[#54734F]">
                    <CheckCircle2 className="h-4 w-4" />
                    {hasStockInfo
                      ? stock <= 5
                        ? `Only ${stock} left in stock`
                        : `In stock (${stock} available)`
                      : "In stock"}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2 text-xs font-medium text-red-600">
                    <XCircle className="h-4 w-4" />
                    Out of stock
                  </span>
                )}
              </div>
            </div>

            {isDemo && (
              <div className="mt-6 border border-[#E5D9CC] bg-[#FFFCF8] p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#65452F]">
                  Sample catalogue item
                </p>
                <p className="mt-2 text-xs leading-6 text-[#806B59]">
                  This product is provided by an external demo API. It is
                  displayed for catalogue demonstration only and cannot be
                  purchased or fulfilled through ShopSphere.
                </p>
              </div>
            )}

            {product.description && (
              <div className="mt-7">
                <h2 className="font-serif text-xl text-[#38271E]">
                  Product description
                </h2>

                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-[#806B59]">
                  {product.description}
                </p>
              </div>
            )}

            <div className="mt-9 border-t border-[#DFD0BF] pt-8">
              <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A58265]">
                Quantity
              </p>

              <div className="flex flex-wrap items-center gap-3">

                <div className="inline-flex items-center border border-[#D9C3AC] bg-[#FFFCF8]">
                  <button
                    type="button"
                    onClick={() => changeQty(-1)}
                    disabled={!inStock || quantity <= 1}
                    aria-label="Decrease quantity"
                    className="p-3 text-[#65452F] transition hover:bg-[#E9DCCB] disabled:opacity-40"
                  >
                    <Minus className="h-4 w-4" />
                  </button>

                  <span
                    className="w-12 text-center text-sm font-semibold text-[#38271E]"
                    aria-live="polite"
                  >
                    {quantity}
                  </span>

                  <button
                    type="button"
                    onClick={() => changeQty(1)}
                    disabled={!inStock || quantity >= maxQty}
                    aria-label="Increase quantity"
                    className="p-3 text-[#65452F] transition hover:bg-[#E9DCCB] disabled:opacity-40"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAdd}
                  disabled={!inStock}
                  className="inline-flex flex-1 items-center justify-center gap-2 bg-[#65452F] px-6 py-4 text-[10px] font-semibold uppercase tracking-[0.15em] text-white transition hover:bg-[#38271E] disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
                >
                  <ShoppingCart className="h-4 w-4" />
                  {isDemo ? "Demo Only" : added ? "Added to cart" : "Add to cart"}
                </button>

                <button
                  type="button"
                  onClick={handleBuyNow}
                  disabled={!inStock}
                  className="inline-flex flex-1 items-center justify-center border border-[#65452F] px-7 py-4 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#65452F] transition hover:bg-[#E9DCCB] disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
                >
                  Buy now
                </button>
              </div>

              {added && (
                <p className="mt-5 text-sm text-[#54734F]" role="status">
                  Item added successfully.{" "}
                  <Link
                    to="/cart"
                    className="font-semibold underline underline-offset-4"
                  >
                    View cart
                  </Link>
                </p>
              )}
            </div>

            <div className="mt-9 border-t border-[#DFD0BF] pt-6">
              <p className="text-center text-[10px] uppercase tracking-[0.18em] text-[#A58265]">
                Thoughtfully selected. Made for everyday living.
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
