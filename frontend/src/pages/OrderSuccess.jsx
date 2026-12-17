
import { Link, useParams } from "react-router-dom";
import { CheckCircle2, Package, ShoppingBag } from "lucide-react";

export default function OrderSuccess() {
  const { id } = useParams();

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F4EDE3] px-4 py-12">
      <div className="w-full max-w-xl border border-[#E5D9CC] bg-[#FFFCF8] px-6 py-12 text-center shadow-[0_12px_40px_rgba(74,48,30,0.05)] sm:px-12">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#E9DCCB]">
          <CheckCircle2 className="h-10 w-10 text-[#65452F]" />
        </div>

        <p className="mt-8 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#A58265]">
          Thank you for shopping with us
        </p>

        <h1 className="mt-4 font-serif text-4xl text-[#38271E] sm:text-5xl">
          Order placed.
        </h1>

        <p className="mx-auto mt-5 max-w-sm text-sm leading-7 text-[#806B59]">
          Your order has been successfully placed. We'll prepare your items
          for delivery.
        </p>

        <div className="mt-8 border border-[#E9DED2] bg-[#FBF8F3] p-5">
          <Package className="mx-auto h-6 w-6 text-[#A58265]" />

          <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A58265]">
            Order reference
          </p>

          <p className="mt-2 break-all text-sm font-medium text-[#38271E]">
            {id}
          </p>

          <p className="mt-4 text-xs text-[#806B59]">
            Payment method: Cash on Delivery
          </p>
        </div>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/products"
            className="inline-flex items-center justify-center gap-2 bg-[#65452F] px-7 py-4 text-[10px] font-semibold uppercase tracking-[0.15em] text-white transition hover:bg-[#38271E]"
          >
            <ShoppingBag className="h-4 w-4" />
            Continue shopping
          </Link>

          <Link
            to="/my-orders"
            className="inline-flex items-center justify-center border border-[#D9C3AC] px-7 py-4 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#65452F] transition hover:bg-[#F4EDE3]"
          >
            View my orders
          </Link>
        </div>
      </div>
    </main>
  );
}
