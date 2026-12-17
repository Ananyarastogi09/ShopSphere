
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Loader2,
  Package,
  RefreshCw,
} from "lucide-react";
import api from "../services/api";
import { formatPrice } from "../utils/helpers";

const statuses = [
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

export default function AdminOrders() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  const fetchOrders = async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("accessToken");

      if (!token) {
        navigate("/login", {
          state: { from: "/admin/orders" },
          replace: true,
        });
        return;
      }

      const response = await api.get("/orders/all", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setOrders(response.data.orders || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load orders."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateStatus = async (orderId, status) => {
    setUpdatingId(orderId);
    setError("");

    try {
      const token = localStorage.getItem("accessToken");

      const response = await api.patch(
        `/orders/${orderId}/status`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setOrders((current) =>
        current.map((order) =>
          order._id === orderId ? response.data.order : order
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update order status."
      );
    } finally {
      setUpdatingId("");
    }
  };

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
      <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-8 lg:px-12">
        <header className="flex flex-col justify-between gap-5 border-b border-[#DFD0BF] pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#A58265]">
              Store management
            </p>

            <h1 className="mt-3 font-serif text-4xl sm:text-5xl">
              Customer orders.
            </h1>

            <p className="mt-3 text-sm text-[#806B59]">
              Manage purchases and update delivery status.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchOrders}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 border border-[#D9C3AC] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[#65452F] transition hover:bg-[#E9DCCB] disabled:opacity-50"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh orders
          </button>
        </header>

        <div className="mt-7 border border-[#E5D9CC] bg-[#FFFCF8] p-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A58265]">
            Total orders
          </p>

          <p className="mt-2 font-serif text-4xl text-[#65452F]">
            {orders.length}
          </p>
        </div>

        {error && (
          <div role="alert" className="mt-6 border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex min-h-[300px] items-center justify-center gap-3 text-sm text-[#806B59]">
            <Loader2 className="h-5 w-5 animate-spin" />
            Loading orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="mt-10 border border-[#E5D9CC] bg-[#FFFCF8] p-12 text-center">
            <Package className="mx-auto h-10 w-10 text-[#A58265]" />
            <h2 className="mt-5 font-serif text-3xl">
              No orders yet.
            </h2>
            <p className="mt-3 text-sm text-[#806B59]">
              Customer orders will appear here.
            </p>
          </div>
        ) : (
          <div className="mt-8 space-y-5">
            {orders.map((order) => (
              <article
                key={order._id}
                className="border border-[#E5D9CC] bg-[#FFFCF8] p-5 sm:p-7"
              >
                <div className="flex flex-col justify-between gap-4 border-b border-[#E9DED2] pb-5 lg:flex-row lg:items-center">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A58265]">
                      Order ID
                    </p>

                    <p className="mt-2 break-all text-sm font-medium">
                      {order._id}
                    </p>

                    <p className="mt-2 text-xs text-[#806B59]">
                      {new Date(order.createdAt).toLocaleString("en-IN")}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A58265]">
                      Customer
                    </p>

                    <p className="mt-2 text-sm font-medium">
                      {order.shippingAddress?.fullname}
                    </p>

                    <p className="mt-1 text-xs text-[#806B59]">
                      {order.shippingAddress?.email}
                    </p>

                    <p className="mt-1 text-xs text-[#806B59]">
                      {order.shippingAddress?.phone}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A58265]">
                      Order total
                    </p>

                    <p className="mt-2 font-serif text-2xl text-[#65452F]">
                      {formatPrice(order.totalPrice)}
                    </p>
                  </div>

                  <span className={`w-fit px-4 py-2 text-[10px] font-semibold uppercase tracking-wider ${statusClass(order.orderStatus)}`}>
                    {order.orderStatus}
                  </span>
                </div>

                <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_260px]">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A58265]">
                      Ordered products
                    </p>

                    <div className="mt-4 space-y-4">
                      {order.orderItems.map((item, index) => (
                        <div
                          key={`${order._id}-${index}`}
                          className="flex items-center gap-4"
                        >
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden bg-[#F0E7DC]">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <Package className="h-5 w-5 text-[#A58265]" />
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium">
                              {item.name}
                            </p>

                            <p className="mt-1 text-xs text-[#806B59]">
                              {item.quantity} × {formatPrice(item.price)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-6 border-t border-[#E9DED2] pt-5">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A58265]">
                        Delivery address
                      </p>

                      <p className="mt-2 text-sm leading-6 text-[#806B59]">
                        {order.shippingAddress?.address},{" "}
                        {order.shippingAddress?.city},{" "}
                        {order.shippingAddress?.state} -{" "}
                        {order.shippingAddress?.postalCode}
                      </p>
                    </div>
                  </div>

                  <div className="border border-[#E9DED2] bg-[#FBF8F3] p-5">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A58265]">
                      Update order status
                    </p>

                    <select
                      value={order.orderStatus}
                      onChange={(e) =>
                        updateStatus(order._id, e.target.value)
                      }
                      disabled={
                        updatingId === order._id ||
                        order.orderStatus === "Cancelled"
                      }
                      className="mt-4 w-full border border-[#D9C3AC] bg-white px-3 py-3 text-sm text-[#38271E] outline-none focus:border-[#76543E] disabled:opacity-50"
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>

                    {updatingId === order._id && (
                      <p className="mt-3 flex items-center gap-2 text-xs text-[#806B59]">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Updating...
                      </p>
                    )}

                    <p className="mt-5 text-xs leading-5 text-[#806B59]">
                      Payment method: Cash on Delivery
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        <Link
          to="/"
          className="mt-8 inline-block text-xs font-semibold uppercase tracking-wider text-[#65452F] underline underline-offset-4"
        >
          Back to shop
        </Link>
      </div>
    </main>
  );
}
