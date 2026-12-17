
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Loader2,
  Package,
  ShoppingBag,
} from "lucide-react";
import api from "../services/api";
import { formatPrice } from "../utils/helpers";

export default function MyOrders() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      const token = localStorage.getItem("accessToken");

      if (!token) {
        navigate("/login", {
          state: { from: "/my-orders" },
          replace: true,
        });
        return;
      }

      try {
        const response = await api.get("/orders/my-orders", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setOrders(response.data.orders || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load your orders."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [navigate]);

  const statusClass = (status) => {
    const styles = {
      Processing: "bg-amber-50 text-amber-800",
      Shipped: "bg-blue-50 text-blue-800",
      Delivered: "bg-green-50 text-green-800",
      Cancelled: "bg-red-50 text-red-800",
    };

    return styles[status] || "bg-[#F0E7DC] text-[#65452F]";
  };

  return (
    <main className="min-h-screen bg-[#F4EDE3] text-[#38271E]">
      <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-8 lg:px-12">
        <header className="border-b border-[#DFD0BF] pb-8">
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#A58265]">
            Your account
          </p>

          <h1 className="mt-3 font-serif text-4xl sm:text-5xl">
            My orders.
          </h1>

          <p className="mt-3 text-sm text-[#806B59]">
            Keep track of your ShopSphere purchases.
          </p>
        </header>

        {loading ? (
          <div className="flex min-h-[350px] items-center justify-center gap-3 text-sm text-[#806B59]">
            <Loader2 className="h-5 w-5 animate-spin" />
            Loading your orders...
          </div>
        ) : error ? (
          <div className="mt-10 border border-red-200 bg-red-50 p-6 text-sm text-red-700">
            {error}
          </div>
        ) : orders.length === 0 ? (
          <div className="mx-auto mt-16 max-w-md border border-[#E5D9CC] bg-[#FFFCF8] p-10 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-[#A58265]" />

            <h2 className="mt-5 font-serif text-3xl">
              No orders yet.
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#806B59]">
              Your orders will appear here once you make your first purchase.
            </p>

            <Link
              to="/products"
              className="mt-7 inline-flex items-center gap-3 bg-[#65452F] px-7 py-4 text-[10px] font-semibold uppercase tracking-[0.15em] text-white transition hover:bg-[#38271E]"
            >
              Explore products
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-9 space-y-5">
            {orders.map((order) => (
              <article
                key={order._id}
                className="border border-[#E5D9CC] bg-[#FFFCF8] p-5 sm:p-7"
              >
                <div className="flex flex-col justify-between gap-4 border-b border-[#E9DED2] pb-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A58265]">
                      Order reference
                    </p>

                    <p className="mt-2 break-all text-sm font-medium">
                      {order._id}
                    </p>

                    <p className="mt-2 text-xs text-[#806B59]">
                      {new Date(order.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                  </div>

                  <span
                    className={`w-fit px-4 py-2 text-[10px] font-semibold uppercase tracking-wider ${statusClass(order.orderStatus)}`}
                  >
                    {order.orderStatus}
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  {order.orderItems.map((item, index) => (
                    <div
                      key={`${order._id}-${index}`}
                      className="flex items-center gap-4"
                    >
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden bg-[#F0E7DC]">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Package className="h-6 w-6 text-[#A58265]" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-sm font-medium">
                          {item.name}
                        </p>

                        <p className="mt-1 text-xs text-[#806B59]">
                          Quantity: {item.quantity}
                        </p>
                      </div>

                      <p className="shrink-0 text-sm font-medium text-[#65452F]">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex flex-col justify-between gap-3 border-t border-[#E9DED2] pt-5 sm:flex-row sm:items-center">
                  <p className="text-xs text-[#806B59]">
                    Payment: Cash on Delivery
                  </p>

                  <p className="font-serif text-xl text-[#65452F]">
                    Total: {formatPrice(order.totalPrice)}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
