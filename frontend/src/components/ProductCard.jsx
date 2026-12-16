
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
    <article className="group flex h-full flex-col overflow-hidden border border-[#E5D9CC] bg-[#FFFCF8] transition duration-300 hover:-translate-y-1 hover:border-[#C9AD91] hover:shadow-[0_14px_35px_rgba(74,48,30,0.10)]">

      <Link
        to={`/products/${id}`}
        className="relative block aspect-[4/5] overflow-hidden bg-[#E9DCCB]"
      >
        {image ? (
          <img
            src={image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[#A58265]">
            <ImageOff className="h-10 w-10" />
          </div>
        )}

        {outOfStock && (
          <span className="absolute left-3 top-3 bg-[#38271E]/90 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.15em] text-white">
            Out of stock
          </span>
        )}

        {!outOfStock && (
          <span className="absolute bottom-3 left-3 bg-[#FFFCF8]/90 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.15em] text-[#65452F] opacity-0 transition duration-300 group-hover:opacity-100">
            View details
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-5">

        {product.category && (
          <span className="mb-2 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#A58265]">
            {product.category}
          </span>
        )}

        <Link
          to={`/products/${id}`}
          className="line-clamp-2 font-serif text-lg leading-snug text-[#38271E] transition hover:text-[#A58265]"
        >
          {product.name}
        </Link>

        {product.brand && (
          <p className="mt-1.5 text-xs tracking-wide text-[#927B65]">
            {product.brand}
          </p>
        )}

        {Number(product.ratings) > 0 && (
          <div className="mt-3 flex items-center gap-1.5 text-xs text-[#A58265]">
            <Star className="h-3.5 w-3.5 fill-current" />
            <span className="font-medium text-[#65452F]">
              {Number(product.ratings).toFixed(1)}
            </span>
          </div>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#EDE4DA] pt-4 mt-4">
          <span className="font-serif text-lg font-semibold text-[#65452F]">
            {formatPrice(product.price)}
          </span>

          <button
            type="button"
            onClick={handleAdd}
            disabled={outOfStock}
            aria-label={`Add ${product.name} to cart`}
            className={`inline-flex items-center gap-2 px-3 py-2.5 text-[9px] font-semibold uppercase tracking-[0.12em] transition ${
              added
                ? "bg-[#E9DCCB] text-[#65452F]"
                : "bg-[#65452F] text-white hover:bg-[#38271E]"
            } disabled:cursor-not-allowed disabled:bg-[#D9C3AC] disabled:text-[#806B59]`}
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            {added ? "Added" : "Add"}
          </button>
        </div>
      </div>
    </article>
  );
}
