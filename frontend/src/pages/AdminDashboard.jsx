
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  IndianRupee,
  Loader2,
  Package,
  RefreshCw,
  ShoppingBag,
  Users,
} from "lucide-react";
import api from "../services/api";
import { formatPrice } from "../utils/helpers";

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("accessToken");

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      const response = await api.get("/orders/admin/dashboard", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setDashboard(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const stats = dashboard?.stats;

  const cards = [
    {
      label: "Total Revenue",
      value: formatPrice(stats?.totalRevenue || 0),
      icon: IndianRupee,
    },
    {
      label: "Total Orders",
      value: stats?.totalOrders || 0,
      icon: ShoppingBag,
    },
    {
      label: "Customers",
      value: stats?.totalCustomers || 0,
      icon: Users,
    },
    {
      label: "Active Products",
      value: stats?.totalProducts || 0,
      icon: Package,
    },
  ];

  const sales = dashboard?.salesOverview || [];
  const maxRevenue = Math.max(
    ...sales.map((item) => item.revenue),
    1
  );

  return (
    <main className="min-h-screen bg-[#F4EDE3] text-[#38271E]">
      <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-8 lg:px-12">
        <header className="flex flex-col justify-between gap-5 border-b border-[#DFD0BF] pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#A58265]">
              Store management
            </p>

            <h1 className="mt-3 font-serif text-4xl sm:text-5xl">
              Admin dashboard.
            </h1>

            <p className="mt-3 text-sm text-[#806B59]">
              Your store performance at a glance.
            </p>
          </div>

          <button
            onClick={fetchDashboard}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 border border-[#D9C3AC] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[#65452F] transition hover:bg-[#E9DCCB] disabled:opacity-50"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh dashboard
          </button>
        </header>

        {error && (
          <div className="mt-6 border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex min-h-[350px] items-center justify-center gap-3 text-sm text-[#806B59]">
            <Loader2 className="h-5 w-5 animate-spin" />
            Loading dashboard...
          </div>
        ) : dashboard && (
          <>
            <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {cards.map((card) => {
                const Icon = card.icon;

                return (
                  <article
                    key={card.label}
                    className="border border-[#E5D9CC] bg-[#FFFCF8] p-6"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A58265]">
                        {card.label}
                      </p>
                      <Icon className="h-5 w-5 text-[#A58265]" />
                    </div>

                    <p className="mt-5 break-words font-serif text-3xl text-[#65452F]">
                      {card.value}
                    </p>
                  </article>
                );
              })}
            </section>

            <section className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
              <article className="border border-[#E5D9CC] bg-[#FFFCF8] p-6 sm:p-8">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A58265]">
                      Last seven days
                    </p>
                    <h2 className="mt-2 font-serif text-2xl">
                      Sales overview
                    </h2>
                  </div>
                  <Activity className="h-5 w-5 text-[#A58265]" />
                </div>

                {sales.length === 0 ? (
                  <p className="py-16 text-center text-sm text-[#806B59]">
                    No sales recorded in the last seven days.
                  </p>
                ) : (
                  <div className="mt-8 flex h-52 items-end gap-3">
                    {sales.map((item) => (
                      <div
                        key={item._id}
                        className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                      >
                        <span className="text-[9px] text-[#806B59]">
                          {formatPrice(item.revenue)}
                        </span>

                        <div
                          className="w-full max-w-12 bg-[#A58265] transition-all hover:bg-[#65452F]"
                          style={{
                            height: `${Math.max(
                              (item.revenue / maxRevenue) * 100,
                              4
                            )}%`,
                          }}
                          title={`${item.orders} orders`}
                        />

                        <span className="text-[9px] text-[#806B59]">
                          {new Date(item._id).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                          })}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </article>

              <article className="border border-[#E5D9CC] bg-[#FFFCF8] p-6 sm:p-8">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A58265]">
                      Inventory
                    </p>
                    <h2 className="mt-2 font-serif text-2xl">
                      Stock alerts
                    </h2>
                  </div>
                  <AlertTriangle className="h-5 w-5 text-[#A58265]" />
                </div>

                <div className="mt-6 flex items-center gap-4 border-b border-[#E9DED2] pb-5">
                  <p className="font-serif text-4xl text-[#65452F]">
                    {stats?.lowStockCount || 0}
                  </p>
                  <p className="text-xs leading-5 text-[#806B59]">
                    Products with 5 or fewer units remaining
                  </p>
                </div>

                {dashboard.lowStockProducts?.length ? (
                  <div className="mt-4 space-y-4">
                    {dashboard.lowStockProducts.map((product) => (
                      <div
                        key={product._id}
                        className="flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {product.name}
                          </p>
                          <p className="mt-1 text-xs text-[#806B59]">
                            {product.category}
                          </p>
                        </div>

                        <span className="shrink-0 text-xs font-semibold text-red-700">
                          {product.stock} left
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-5 text-sm text-[#806B59]">
                    All products have sufficient stock.
                  </p>
                )}
              </article>
            </section>

            <section className="mt-8 border border-[#E5D9CC] bg-[#FFFCF8] p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A58265]">
                    Latest activity
                  </p>
                  <h2 className="mt-2 font-serif text-2xl">
                    Recent orders
                  </h2>
                </div>

                <Link
                  to="/admin/orders"
                  className="text-xs font-semibold uppercase tracking-wider text-[#65452F] underline underline-offset-4"
                >
                  Manage all orders
                </Link>
              </div>

              {dashboard.recentOrders?.length ? (
                <div className="mt-6 overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left">
                    <thead>
                      <tr className="border-b border-[#E9DED2] text-[10px] uppercase tracking-wider text-[#A58265]">
                        <th className="pb-4">Order</th>
                        <th className="pb-4">Customer</th>
                        <th className="pb-4">Date</th>
                        <th className="pb-4">Total</th>
                        <th className="pb-4">Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {dashboard.recentOrders.map((order) => (
                        <tr
                          key={order._id}
                          className="border-b border-[#F0E7DC] text-sm last:border-0"
                        >
                          <td className="py-5 font-medium">
                            #{order._id.slice(-7)}
                          </td>
                          <td className="py-5">
                            {order.shippingAddress?.fullname || order.user?.fullname || "Customer"}
                          </td>
                          <td className="py-5 text-xs text-[#806B59]">
                            {new Date(order.createdAt).toLocaleDateString("en-IN")}
                          </td>
                          <td className="py-5 font-medium">
                            {formatPrice(order.totalPrice)}
                          </td>
                          <td className="py-5">
                            <span className="bg-[#F0E7DC] px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-[#65452F]">
                              {order.orderStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="py-12 text-center text-sm text-[#806B59]">
                  No orders available yet.
                </p>
              )}
            </section>

            <div className="mt-8 flex flex-wrap gap-5">
            <Link
              to="/admin/orders"
              className="text-xs font-semibold uppercase tracking-wider text-[#65452F] underline underline-offset-4"
            >
              Manage orders
            </Link>

            <Link
              to="/admin/products"
              className="text-xs font-semibold uppercase tracking-wider text-[#65452F] underline underline-offset-4"
            >
              Manage products
            </Link>

            <Link
              to="/products"
              className="text-xs font-semibold uppercase tracking-wider text-[#65452F] underline underline-offset-4"
            >
              View store
            </Link>
          </div>
          </>
        )}
      </div>
    </main>
  );
}
