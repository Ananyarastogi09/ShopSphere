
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
      <main className="flex min-h-screen items-center justify-center bg-[#F4EDE3] px-4 py-12">
        <div className="w-full max-w-md border border-[#E5D9CC] bg-[#FFFCF8] p-10 text-center shadow-[0_12px_40px_rgba(74,48,30,0.05)]">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E9DCCB]">
            <ShoppingCart className="h-7 w-7 text-[#76543E]" />
          </div>

          <p className="mt-7 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#A58265]">
            Your shopping bag
          </p>

          <h1 className="mt-3 font-serif text-3xl text-[#38271E]">
            Your cart is empty.
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#806B59]">
            Looks like you haven't found your next favourite thing yet.
          </p>

          <Link
            to="/products"
            className="mt-8 inline-flex items-center justify-center gap-3 bg-[#65452F] px-8 py-4 text-[10px] font-semibold uppercase tracking-[0.17em] text-white transition hover:bg-[#38271E]"
          >
            Start shopping
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F4EDE3] text-[#38271E]">
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 lg:px-12">

        <header className="flex flex-col justify-between gap-5 border-b border-[#DFD0BF] pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#A58265]">
              Your selection
            </p>

            <h1 className="mt-3 font-serif text-4xl text-[#38271E] sm:text-5xl">
              Shopping bag.
            </h1>

            <p className="mt-3 text-sm text-[#806B59]">
              {count} {count === 1 ? "item" : "items"} in your bag
            </p>
          </div>

          <button
            type="button"
            onClick={clearCart}
            className="inline-flex items-center gap-2 self-start text-[10px] font-semibold uppercase tracking-[0.15em] text-[#A58265] transition hover:text-red-700 sm:self-auto"
          >
            <Trash2 className="h-4 w-4" />
            Clear cart
          </button>
        </header>

        <div className="mt-9 grid items-start gap-8 lg:grid-cols-[1fr_380px]">

          <section>
            <div className="mb-4 hidden grid-cols-[1fr_auto] border-b border-[#DFD0BF] pb-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A58265] sm:grid">
              <span>Product details</span>
              <span>Subtotal</span>
            </div>

            <ul className="space-y-4">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex gap-4 border border-[#E5D9CC] bg-[#FFFCF8] p-4 transition hover:border-[#D9C3AC] sm:gap-6 sm:p-5"
                >
                  <Link
                    to={`/products/${item.id}`}
                    className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden bg-[#F0E7DC] sm:h-32 sm:w-32"
                  >
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover transition duration-500 hover:scale-105"
                      />
                    ) : (
                      <ImageOff className="h-8 w-8 text-[#BCA58F]" />
                    )}
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          to={`/products/${item.id}`}
                          className="line-clamp-2 font-serif text-lg text-[#38271E] transition hover:text-[#A58265] sm:text-xl"
                        >
                          {item.name}
                        </Link>

                        {item.brand && (
                          <p className="mt-1 text-xs uppercase tracking-wider text-[#A58265]">
                            {item.brand}
                          </p>
                        )}

                        <p className="mt-2 text-xs text-[#806B59]">
                          {formatPrice(item.price)} each
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        aria-label={`Remove ${item.name} from cart`}
                        className="shrink-0 p-2 text-[#A58265] transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                      <div className="inline-flex items-center border border-[#D9C3AC] bg-[#FBF8F3]">
                        <button
                          type="button"
                          onClick={() =>
                            setCartQuantity(item.id, item.quantity - 1)
                          }
                          disabled={item.quantity <= 1}
                          aria-label="Decrease quantity"
                          className="p-2.5 text-[#65452F] transition hover:bg-[#E9DCCB] disabled:opacity-40"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>

                        <span className="w-9 text-center text-xs font-semibold text-[#38271E]">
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
                          className="p-2.5 text-[#65452F] transition hover:bg-[#E9DCCB] disabled:opacity-40"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="font-serif text-lg text-[#65452F] sm:text-xl">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <Link
              to="/products"
              className="mt-7 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#76543E] transition hover:text-[#A58265]"
            >
              <ArrowLeft className="h-4 w-4" />
              Continue shopping
            </Link>
          </section>

          <aside>
            <div className="border border-[#E5D9CC] bg-[#FFFCF8] p-6 shadow-[0_12px_40px_rgba(74,48,30,0.04)] lg:sticky lg:top-6 sm:p-7">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A58265]">
                Summary
              </p>

              <h2 className="mt-3 font-serif text-2xl text-[#38271E]">
                Order summary
              </h2>

              <dl className="mt-7 space-y-5 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-[#806B59]">
                    Subtotal ({count} {count === 1 ? "item" : "items"})
                  </dt>

                  <dd className="font-medium text-[#38271E]">
                    {formatPrice(subtotal)}
                  </dd>
                </div>

                <div className="flex justify-between gap-3">
                  <dt className="text-[#806B59]">Shipping</dt>

                  <dd className="text-right text-xs text-[#A58265]">
                    Calculated at checkout
                  </dd>
                </div>

                <div className="border-t border-[#E9DED2] pt-5">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="font-semibold text-[#38271E]">
                      Total
                    </dt>

                    <dd className="font-serif text-2xl text-[#65452F]">
                      {formatPrice(subtotal)}
                    </dd>
                  </div>
                </div>
              </dl>

              <button
                type="button"
                onClick={handleCheckout}
                className="mt-8 flex w-full items-center justify-center gap-3 bg-[#65452F] py-4 text-[10px] font-semibold uppercase tracking-[0.17em] text-white transition hover:bg-[#38271E]"
              >
                Proceed to checkout
                <ArrowRight className="h-4 w-4" />
              </button>

              <p className="mt-4 text-center text-[10px] leading-5 text-[#A18A74]">
                Shipping charges will be calculated during checkout.
              </p>

              <div className="mt-6 border-t border-[#E9DED2] pt-5">
                <p className="text-center text-[10px] uppercase tracking-[0.16em] text-[#A58265]">
                  Thank you for shopping with us.
                </p>
              </div>
            </div>
          </aside>

        </div>
      </div>
    </main>
  );
}
