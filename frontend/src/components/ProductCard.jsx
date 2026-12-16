
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ImageOff, ShoppingCart, Star } from "lucide-react";
import {
  addToCart,
  formatPrice,
  getProductId,
  getProductImages,
} from "../utils/helpers";

export default function ProductCard({ product }) {
  const id = getProductId(product);
  const image = getProductImages(product)[0];
  const outOfStock = Number(product.stock) <= 0;

  const [added, setAdded] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  const handleAdd = () => {
    const success = addToCart(product, 1);

    if (!success) return;

    setAdded(true);

    clearTimeout(timerRef.current);

    timerRef.current = setTimeout(() => {
      setAdded(false);
    }, 1500);
  };

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900/60 transition duration-300 hover:-translate-y-1 hover:border-cyan-400/40 hover:shadow-[0_10px_40px_-10px_rgba(34,211,238,0.35)]">
      <Link
        to={`/products/${id}`}
        className="relative block aspect-square overflow-hidden bg-slate-800/60"
      >
        {image ? (
          <img
            src={image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-slate-600">
            <ImageOff className="h-10 w-10" />
          </div>
        )}

        {outOfStock && (
          <span className="absolute left-3 top-3 rounded-full bg-red-500/90 px-3 py-1 text-xs font-semibold text-white">
            Out of stock
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        {product.category && (
          <span className="mb-1 text-xs font-medium uppercase tracking-wider text-cyan-400">
            {product.category}
          </span>
        )}

        <Link
          to={`/products/${id}`}
          className="line-clamp-2 font-semibold text-white hover:text-cyan-300"
        >
          {product.name}
        </Link>

        {product.brand && (
          <p className="mt-1 text-sm text-slate-400">{product.brand}</p>
        )}

        {Number(product.ratings) > 0 && (
          <div className="mt-2 flex items-center gap-1 text-sm text-amber-400">
            <Star className="h-4 w-4 fill-current" />
            <span>{Number(product.ratings).toFixed(1)}</span>
          </div>
        )}

        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="text-lg font-bold text-white">
            {formatPrice(product.price)}
          </span>

          <button
            type="button"
            onClick={handleAdd}
            disabled={outOfStock}
            aria-label={`Add ${product.name} to cart`}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-3 py-2 text-sm font-semibold text-white transition hover:from-cyan-400 hover:to-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ShoppingCart className="h-4 w-4" />
            {added ? "Added" : "Add"}
          </button>
        </div>
      </div>
    </div>
  );
}
