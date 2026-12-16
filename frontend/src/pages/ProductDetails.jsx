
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
        const res = await api.get(`/products/${id}`, {
          signal: controller.signal,
        });

        const p = extractProduct(res.data);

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
      <div className="flex min-h-screen items-center justify-center gap-3 bg-slate-950 text-slate-400">
        <Loader2 className="h-6 w-6 animate-spin text-cyan-400" />
        Loading product…
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
        <div
          role="alert"
          className="max-w-md rounded-2xl border border-red-500/30 bg-red-500/10 p-8 text-center"
        >
          <AlertCircle className="mx-auto h-10 w-10 text-red-400" />
          <p className="mt-3 text-red-300">
            {error || "Product not found."}
          </p>
          <Link
            to="/products"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-2.5 text-sm font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to products
          </Link>
        </div>
      </div>
    );
  }

  const images = getProductImages(product);
  const stock = Number(product.stock);
  const hasStockInfo = Number.isFinite(stock);
  const inStock = !hasStockInfo || stock > 0;
  const maxQty = hasStockInfo ? Math.max(stock, 1) : 99;

  const changeQty = (delta) => {
    setQuantity((q) => Math.min(Math.max(1, q + delta), maxQty));
  };

  const handleAdd = () => {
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
    const success = addToCart(product, quantity);

    if (!success) return;

    navigate("/cart");
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Link
          to="/products"
          className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-cyan-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to products
        </Link>

        <div className="mt-6 grid gap-10 lg:grid-cols-2">
          <div>
            <div className="flex aspect-square items-center justify-center overflow-hidden rounded-3xl border border-white/10 bg-slate-900/60">
              {images[activeImage] ? (
                <img
                  src={images[activeImage]}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <ImageOff className="h-16 w-16 text-slate-600" />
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
                    className={`aspect-square overflow-hidden rounded-xl border-2 transition ${
                      i === activeImage
                        ? "border-cyan-400"
                        : "border-white/10 hover:border-white/30"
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
          </div>

          <div>
            {product.category && (
              <span className="text-sm font-medium uppercase tracking-wider text-cyan-400">
                {product.category}
              </span>
            )}

            <h1 className="mt-2 text-3xl font-bold text-white sm:text-4xl">
              {product.name}
            </h1>

            {product.brand && (
              <p className="mt-2 text-slate-400">
                by <span className="text-slate-200">{product.brand}</span>
              </p>
            )}

            {Number(product.ratings) > 0 && (
              <div className="mt-3 flex items-center gap-1.5 text-amber-400">
                <Star className="h-5 w-5 fill-current" />
                <span className="font-medium">
                  {Number(product.ratings).toFixed(1)}
                </span>
              </div>
            )}

            <p className="mt-6 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-4xl font-extrabold text-transparent">
              {formatPrice(product.price)}
            </p>

            <div className="mt-4">
              {inStock ? (
                <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1 text-sm text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  {hasStockInfo
                    ? stock <= 5
                      ? `Only ${stock} left in stock`
                      : `In stock (${stock} available)`
                    : "In stock"}
                </span>
              ) : (
                <span className="inline-flex items-center gap-2 rounded-full bg-red-500/10 px-3 py-1 text-sm text-red-400">
                  <XCircle className="h-4 w-4" />
                  Out of stock
                </span>
              )}
            </div>

            {product.description && (
              <p className="mt-6 whitespace-pre-line leading-relaxed text-slate-400">
                {product.description}
              </p>
            )}

            <div className="mt-8 border-t border-white/10 pt-8">
              <div className="flex flex-wrap items-center gap-4">
                <div className="inline-flex items-center rounded-xl border border-white/10 bg-slate-900/70">
                  <button
                    type="button"
                    onClick={() => changeQty(-1)}
                    disabled={!inStock || quantity <= 1}
                    aria-label="Decrease quantity"
                    className="p-3 text-white transition hover:text-cyan-300 disabled:opacity-40"
                  >
                    <Minus className="h-4 w-4" />
                  </button>

                  <span
                    className="w-12 text-center font-semibold text-white"
                    aria-live="polite"
                  >
                    {quantity}
                  </span>

                  <button
                    type="button"
                    onClick={() => changeQty(1)}
                    disabled={!inStock || quantity >= maxQty}
                    aria-label="Increase quantity"
                    className="p-3 text-white transition hover:text-cyan-300 disabled:opacity-40"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAdd}
                  disabled={!inStock}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-8 py-3.5 font-semibold text-white transition hover:from-cyan-400 hover:to-blue-500 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
                >
                  <ShoppingCart className="h-5 w-5" />
                  {added ? "Added to cart" : "Add to Cart"}
                </button>

                <button
                  type="button"
                  onClick={handleBuyNow}
                  disabled={!inStock}
                  className="inline-flex flex-1 items-center justify-center rounded-xl border border-white/15 px-8 py-3.5 font-semibold text-white transition hover:border-cyan-400/50 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
                >
                  Buy now
                </button>
              </div>

              {added && (
                <p className="mt-4 text-sm text-emerald-400" role="status">
                  Item added.{" "}
                  <Link
                    to="/cart"
                    className="underline hover:text-emerald-300"
                  >
                    View cart
                  </Link>
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
