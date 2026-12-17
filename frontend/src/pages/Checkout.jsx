
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  MapPin,
  ShoppingBag,
} from "lucide-react";
import api from "../services/api";
import {
  clearCart,
  formatPrice,
  useCart,
} from "../utils/helpers";

export default function Checkout() {
  const navigate = useNavigate();
  const { items, count, subtotal } = useCart();

  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
      return {};
    }
  }, []);

  const [form, setForm] = useState({
    fullname: user.fullname || "",
    email: user.email || "",
    phone: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const hasDemoProducts = items.some(
    (item) => String(item.id).startsWith("external-")
  );

  const shippingPrice = subtotal >= 1000 ? 0 : 100;
  const total = subtotal + shippingPrice;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    if (items.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    if (hasDemoProducts) {
      setError("Demo products cannot be ordered. Remove them from your cart.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await api.post(
        "/orders",
        {
          orderItems: items.map((item) => ({
            productId: item.id,
            quantity: item.quantity,
          })),
          shippingAddress: form,
          paymentMethod: "COD",
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
          },
        }
      );

      clearCart();

      navigate(`/order-success/${response.data.order._id}`, {
        replace: true,
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to place your order. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full border border-[#E3D5C6] bg-[#FBF8F3] px-4 py-3.5 text-sm text-[#38271E] outline-none transition placeholder:text-[#B4A08C] focus:border-[#76543E] focus:ring-2 focus:ring-[#76543E]/10";

  if (!localStorage.getItem("accessToken")) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F4EDE3] px-4">
        <div className="max-w-md border border-[#E5D9CC] bg-[#FFFCF8] p-10 text-center">
          <h1 className="font-serif text-3xl text-[#38271E]">
            Sign in required.
          </h1>
          <Link
            to="/login"
            state={{ from: "/checkout" }}
            className="mt-6 inline-block bg-[#65452F] px-8 py-4 text-xs font-semibold uppercase tracking-wider text-white"
          >
            Sign in
          </Link>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F4EDE3] px-4">
        <div className="max-w-md border border-[#E5D9CC] bg-[#FFFCF8] p-10 text-center">
          <ShoppingBag className="mx-auto h-10 w-10 text-[#A58265]" />
          <h1 className="mt-5 font-serif text-3xl text-[#38271E]">
            Your cart is empty.
          </h1>
          <Link
            to="/products"
            className="mt-6 inline-block bg-[#65452F] px-8 py-4 text-xs font-semibold uppercase tracking-wider text-white"
          >
            Explore products
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F4EDE3] text-[#38271E]">
      <div className="mx-auto max-w-[1250px] px-4 py-10 sm:px-8 lg:px-12">
        <header className="border-b border-[#DFD0BF] pb-7">
          <Link
            to="/cart"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-wider text-[#76543E] hover:text-[#A58265]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to bag
          </Link>

          <p className="mt-7 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#A58265]">
            Almost yours
          </p>

          <h1 className="mt-3 font-serif text-4xl sm:text-5xl">
            Checkout.
          </h1>

          <p className="mt-3 text-sm text-[#806B59]">
            Enter your delivery details to complete your order.
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="mt-9 grid items-start gap-8 lg:grid-cols-[1fr_380px]"
        >
          <section className="space-y-7">
            <div className="border border-[#E5D9CC] bg-[#FFFCF8] p-6 sm:p-8">
              <div className="flex items-center gap-3 border-b border-[#E9DED2] pb-5">
                <MapPin className="h-5 w-5 text-[#A58265]" />
                <div>
                  <h2 className="font-serif text-2xl">
                    Delivery address
                  </h2>
                  <p className="mt-1 text-xs text-[#806B59]">
                    Where should we deliver your order?
                  </p>
                </div>
              </div>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#65452F]">
                    Full name
                  </label>
                  <input
                    required
                    name="fullname"
                    value={form.fullname}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Your full name"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#65452F]">
                    Email address
                  </label>
                  <input
                    required
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="you@example.com"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#65452F]">
                    Phone number
                  </label>
                  <input
                    required
                    type="tel"
                    name="phone"
                    pattern="[0-9+() -]{10,20}"
                    value={form.phone}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Your phone number"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#65452F]">
                    Street address
                  </label>
                  <textarea
                    required
                    name="address"
                    rows={3}
                    value={form.address}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="House number, street, area"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#65452F]">
                    City
                  </label>
                  <input
                    required
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="City"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#65452F]">
                    State
                  </label>
                  <input
                    required
                    name="state"
                    value={form.state}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="State"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#65452F]">
                    PIN code
                  </label>
                  <input
                    required
                    name="postalCode"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    value={form.postalCode}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="6-digit PIN code"
                  />
                </div>
              </div>
            </div>

            <div className="border border-[#E5D9CC] bg-[#FFFCF8] p-6 sm:p-8">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A58265]">
                Payment method
              </p>

              <div className="mt-5 flex items-center gap-4 border border-[#D9C3AC] bg-[#FBF8F3] p-5">
                <CheckCircle2 className="h-5 w-5 text-[#76543E]" />
                <div>
                  <p className="text-sm font-semibold text-[#38271E]">
                    Cash on Delivery
                  </p>
                  <p className="mt-1 text-xs text-[#806B59]">
                    Pay when your order arrives.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <aside className="border border-[#E5D9CC] bg-[#FFFCF8] p-6 shadow-[0_12px_40px_rgba(74,48,30,0.04)] lg:sticky lg:top-6 sm:p-7">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A58265]">
              Your selection
            </p>

            <h2 className="mt-3 font-serif text-2xl">
              Order summary
            </h2>

            <div className="mt-6 space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between gap-4 text-sm"
                >
                  <div>
                    <p className="font-medium text-[#38271E]">
                      {item.name}
                    </p>
                    <p className="mt-1 text-xs text-[#806B59]">
                      Quantity: {item.quantity}
                    </p>
                  </div>
                  <p className="shrink-0 text-[#65452F]">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 space-y-4 border-t border-[#E9DED2] pt-5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#806B59]">
                  Subtotal ({count} items)
                </span>
                <span>{formatPrice(subtotal)}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-[#806B59]">Shipping</span>
                <span>
                  {shippingPrice === 0 ? "Free" : formatPrice(shippingPrice)}
                </span>
              </div>

              <div className="flex justify-between border-t border-[#E9DED2] pt-5">
                <span className="font-semibold">Total</span>
                <span className="font-serif text-2xl text-[#65452F]">
                  {formatPrice(total)}
                </span>
              </div>
            </div>

            {hasDemoProducts && (
              <p className="mt-5 border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                Your cart contains demo products. Remove them before placing an order.
              </p>
            )}

            {error && (
              <p role="alert" className="mt-5 border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || hasDemoProducts}
              className="mt-7 flex w-full items-center justify-center gap-3 bg-[#65452F] py-4 text-[10px] font-semibold uppercase tracking-[0.17em] text-white transition hover:bg-[#38271E] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Placing order...
                </>
              ) : (
                <>
                  Place order
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <p className="mt-4 text-center text-[10px] leading-5 text-[#A18A74]">
              Your order will be placed using Cash on Delivery.
            </p>
          </aside>
        </form>
      </div>
    </main>
  );
}
