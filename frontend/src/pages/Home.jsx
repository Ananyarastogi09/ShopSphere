import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Headphones,
  Laptop,
  Shirt,
  Home as HomeIcon,
  Dumbbell,
  Sparkles,
  ShieldCheck,
  Truck,
  RotateCcw,
  Headset,
  Loader2,
  ShoppingBag,
} from "lucide-react";
import api from "../services/api";
import ProductCard from "../components/ProductCard";
import { extractProducts, getErrorMessage, getProductId } from "../utils/helpers";

const CATEGORIES = [
  { name: "Electronics", icon: Laptop },
  { name: "Audio", icon: Headphones },
  { name: "Fashion", icon: Shirt },
  { name: "Home", icon: HomeIcon },
  { name: "Sports", icon: Dumbbell },
  { name: "Beauty", icon: Sparkles },
];

const BENEFITS = [
  { icon: Truck, title: "Fast Delivery", text: "Quick, reliable shipping on every order." },
  { icon: ShieldCheck, title: "Secure Shopping", text: "Your account is protected with JWT authentication." },
  { icon: RotateCcw, title: "Easy Returns", text: "Hassle-free returns on eligible items." },
  { icon: Headset, title: "24/7 Support", text: "Help is always one message away." },
];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      try {
        const res = await api.get("/products", {
          params: { page: 1, limit: 8 },
          signal: controller.signal,
        });
        setProducts(extractProducts(res.data));
      } catch (err) {
        if (err.code === "ERR_CANCELED") return;
        setError(getErrorMessage(err, "Could not load featured products."));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();
    return () => controller.abort();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-cyan-500/20 blur-[140px]" />
        <div className="pointer-events-none absolute right-0 top-40 h-[300px] w-[400px] rounded-full bg-blue-600/20 blur-[120px]" />
        <div className="relative mx-auto max-w-7xl px-4 py-24 text-center sm:px-6 sm:py-32 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 py-1.5 text-sm text-cyan-300">
            <ShoppingBag className="h-4 w-4" /> Welcome to ShopSphere
          </span>
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl">
            Shop the future,{" "}
            <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              beautifully.
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base text-slate-400 sm:text-lg">
            Discover premium products, curated for quality and delivered with care.
            One sphere. Everything you need.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-8 py-3.5 font-semibold text-white shadow-lg shadow-cyan-500/20 transition hover:scale-[1.03] hover:from-cyan-400 hover:to-blue-500"
            >
              Shop Now <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-8 py-3.5 font-semibold text-white transition hover:border-cyan-400/50 hover:bg-white/5"
            >
              Create account
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold text-white sm:text-3xl">Featured categories</h2>
        <p className="mt-2 text-slate-400">Browse by what you love.</p>
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORIES.map(({ name, icon: Icon }) => (
            <Link
              key={name}
              to={`/products?category=${encodeURIComponent(name)}`}
              className="group flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-slate-900/60 p-6 transition duration-300 hover:-translate-y-1 hover:border-cyan-400/40 hover:bg-slate-900"
            >
              <span className="rounded-xl bg-cyan-400/10 p-3 text-cyan-400 transition group-hover:bg-cyan-400/20">
                <Icon className="h-6 w-6" />
              </span>
              <span className="text-sm font-medium text-white">{name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured products */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white sm:text-3xl">Featured products</h2>
            <p className="mt-2 text-slate-400">Fresh picks from our catalogue.</p>
          </div>
          <Link to="/products" className="hidden items-center gap-1 text-cyan-400 hover:text-cyan-300 sm:inline-flex">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8">
          {loading ? (
            <div className="flex items-center justify-center gap-3 py-16 text-slate-400">
              <Loader2 className="h-6 w-6 animate-spin text-cyan-400" /> Loading products…
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center text-red-300">
              {error}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-10 text-center text-slate-400">
              No products available yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((p) => (
                <ProductCard key={getProductId(p)} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Benefits */}
      <section className="border-y border-white/10 bg-slate-900/40">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          {BENEFITS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-start gap-4">
              <span className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
                <Icon className="h-6 w-6" />
              </span>
              <div>
                <h3 className="font-semibold text-white">{title}</h3>
                <p className="mt-1 text-sm text-slate-400">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 text-xl font-bold text-white">
              <ShoppingBag className="h-6 w-6 text-cyan-400" /> ShopSphere
            </div>
            <p className="mt-3 max-w-sm text-sm text-slate-400">
              A full-stack e-commerce experience built with React, Express and MongoDB.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-white">Shop</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li><Link className="hover:text-cyan-300" to="/products">All products</Link></li>
              <li><Link className="hover:text-cyan-300" to="/cart">Cart</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white">Account</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li><Link className="hover:text-cyan-300" to="/login">Sign in</Link></li>
              <li><Link className="hover:text-cyan-300" to="/register">Register</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 border-t border-white/10 pt-6 text-center text-sm text-slate-500">
          © {new Date().getFullYear()} ShopSphere. All rights reserved.
        </div>
      </footer>
    </div>
  );
}