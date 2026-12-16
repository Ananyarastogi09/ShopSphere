
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ImageOff,
  Minus,
  Plus,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import {
  clearCart,
  formatPrice,
  removeFromCart,
  setCartQuantity,
  useCart,
} from "../utils/helpers";

export default function Cart() {
  const navigate = useNavigate();
  const { items, count, subtotal } = useCart();

  const handleCheckout = () => {
    const token = localStorage.getItem("accessToken");

    if (!token) {
      navigate("/login", { state: { from: "/cart" } });
      return;
    }

    navigate("/checkout");
  };

  if (items.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
        <div className="max-w-md rounded-3xl border border-white/10 bg-slate-900/60 p-10 text-center">
          <ShoppingCart className="mx-auto h-14 w-14 text-slate-600" />
          <h1 className="mt-5 text-2xl font-bold text-white">
            Your cart is empty
          </h1>
          <p className="mt-2 text-slate-400">
            Looks like you haven't added anything yet.
          </p>
          <Link
            to="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-8 py-3 font-semibold text-white transition hover:from-cyan-400 hover:to-blue-500"
          >
            Start shopping <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white sm:text-4xl">
              Shopping cart
            </h1>
            <p className="mt-2 text-slate-400">
              {count} {count === 1 ? "item" : "items"}
            </p>
          </div>

          <button
            type="button"
            onClick={clearCart}
            className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-red-400"
          >
            <Trash2 className="h-4 w-4" /> Clear cart
          </button>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
          <ul className="space-y-4">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex gap-4 rounded-2xl border border-white/10 bg-slate-900/60 p-4 transition hover:border-cyan-400/30 sm:gap-6 sm:p-5"
              >
                <Link
                  to={`/products/${item.id}`}
                  className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-800/60 sm:h-28 sm:w-28"
                >
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ImageOff className="h-8 w-8 text-slate-600" />
                  )}
                </Link>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        to={`/products/${item.id}`}
                        className="line-clamp-2 font-semibold text-white hover:text-cyan-300"
                      >
                        {item.name}
                      </Link>

                      {item.brand && (
                        <p className="mt-0.5 text-sm text-slate-400">
                          {item.brand}
                        </p>
                      )}

                      <p className="mt-1 text-sm text-slate-400">
                        {formatPrice(item.price)} each
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      aria-label={`Remove ${item.name} from cart`}
                      className="rounded-lg p-2 text-slate-500 transition hover:bg-red-500/10 hover:text-red-400"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="mt-auto flex items-center justify-between pt-4">
                    <div className="inline-flex items-center rounded-xl border border-white/10 bg-slate-900/70">
                      <button
                        type="button"
                        onClick={() =>
                          setCartQuantity(item.id, item.quantity - 1)
                        }
                        disabled={item.quantity <= 1}
                        aria-label="Decrease quantity"
                        className="p-2 text-white transition hover:text-cyan-300 disabled:opacity-40"
                      >
                        <Minus className="h-4 w-4" />
                      </button>

                      <span className="w-10 text-center text-sm font-semibold text-white">
                        {item.quantity}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          setCartQuantity(item.id, item.quantity + 1)
                        }
                        disabled={
                          item.stock != null &&
                          item.quantity >= item.stock
                        }
                        aria-label="Increase quantity"
                        className="p-2 text-white transition hover:text-cyan-300 disabled:opacity-40"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <span className="text-lg font-bold text-white">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <aside>
            <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-6 lg:sticky lg:top-6">
              <h2 className="text-lg font-semibold text-white">
                Order summary
              </h2>

              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-400">
                    Subtotal ({count} {count === 1 ? "item" : "items"})
                  </dt>
                  <dd className="text-white">{formatPrice(subtotal)}</dd>
                </div>

                <div className="flex justify-between">
                  <dt className="text-slate-400">Shipping</dt>
                  <dd className="text-slate-400">
                    Calculated at checkout
                  </dd>
                </div>

                <div className="flex justify-between border-t border-white/10 pt-4 text-base">
                  <dt className="font-semibold text-white">Total</dt>
                  <dd className="font-bold text-cyan-300">
                    {formatPrice(subtotal)}
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={handleCheckout}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 py-3.5 font-semibold text-white transition hover:from-cyan-400 hover:to-blue-500"
              >
                Proceed to Checkout <ArrowRight className="h-5 w-5" />
              </button>

              <Link
                to="/products"
                className="mt-4 flex items-center justify-center gap-2 text-sm text-slate-400 transition hover:text-cyan-300"
              >
                <ArrowLeft className="h-4 w-4" /> Continue shopping
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
