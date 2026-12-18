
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
  MoveRight,
} from "lucide-react";
import api from "../services/api";
import ProductCard from "../components/ProductCard";
import {
  extractProducts,
  getErrorMessage,
  getProductId,
} from "../utils/helpers";

const CATEGORIES = [
  { name: "Audio", category: "Audio", icon: Headphones },
  { name: "Beauty", category: "Beauty", icon: Sparkles },
  { name: "Electronics", category: "Electronics", icon: Laptop },
  { name: "Fashion", category: "Fashion", icon: Shirt },
  { name: "Home", category: "Home", icon: HomeIcon },
  { name: "Sports", category: "Sports", icon: Dumbbell },
  { name: "Fragrances", category: "Fragrances", icon: Sparkles },
  { name: "Furniture", category: "Furniture", icon: ShoppingBag },
];

const BENEFITS = [
  {
    icon: Truck,
    title: "Fast Delivery",
    text: "Quick and reliable shipping on every order.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Shopping",
    text: "Shop with confidence and protected accounts.",
  },
  {
    icon: RotateCcw,
    title: "Easy Returns",
    text: "Hassle-free returns on eligible items.",
  },
  {
    icon: Headset,
    title: "Customer Support",
    text: "We're here to help with your shopping journey.",
  },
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

        setError(
          getErrorMessage(err, "Could not load featured products.")
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    })();

    return () => controller.abort();
  }, []);

  return (
    <main className="min-h-screen bg-[#F4EDE3] text-[#332319]">
      <div className="bg-[#65452F] px-4 py-2 text-center text-[10px] font-medium tracking-[0.2em] text-[#F8F1E8] sm:text-xs">
        A LITTLE SOMETHING SPECIAL, JUST FOR YOU
      </div>

      <section className="mx-auto max-w-[1440px] px-5 pb-16 pt-12 sm:px-10 sm:pb-24 sm:pt-16 lg:px-16">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="order-2 text-center lg:order-1 lg:text-left">
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.25em] text-[#96775D]">
              Discover the ShopSphere collection
            </p>

            <h1 className="font-serif text-5xl leading-[1.12] tracking-tight text-[#38271E] sm:text-6xl lg:text-7xl">
              Find things
              <br />
              you'll <span className="italic text-[#A58265]">love.</span>
            </h1>

            <p className="mx-auto mt-7 max-w-md text-sm leading-7 text-[#806B59] sm:text-base lg:mx-0">
              Thoughtfully selected products for your everyday life.
              Explore a world of possibilities, all in one place.
            </p>

            <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row lg:justify-start">
              <Link
                to="/products"
                className="group inline-flex items-center justify-center gap-3 bg-[#65452F] px-9 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#FFF9F1] transition duration-300 hover:bg-[#38271E]"
              >
                Shop Collection
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>

              <Link
                to="/register"
                className="inline-flex items-center gap-2 border-b border-[#A58265] px-2 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#65452F] transition hover:text-[#A58265]"
              >
                Join ShopSphere
                <MoveRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-12 hidden items-center gap-5 border-t border-[#DCCBBB] pt-7 lg:flex">
              <div>
                <p className="font-serif text-2xl text-[#65452F]">Curated</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-[#927B65]">
                  Product collections
                </p>
              </div>

              <div className="h-10 w-px bg-[#DCCBBB]" />

              <div>
                <p className="font-serif text-2xl text-[#65452F]">One place</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-[#927B65]">
                  Everything you love
                </p>
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <div className="relative mx-auto max-w-[580px]">
              <div className="absolute -right-3 -top-3 h-full w-full border border-[#CBB59E] sm:-right-5 sm:-top-5" />

              <div className="relative aspect-[4/4.5] overflow-hidden bg-[#E4D5C3]">
                <img
                  src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=85"
                  alt="Elegant lifestyle shopping collection"
                  className="h-full w-full object-cover"
                />

                <div className="absolute inset-0 bg-[#38271E]/10" />

                <div className="absolute bottom-5 left-5 bg-[#F4EDE3]/95 px-5 py-4 sm:bottom-8 sm:left-8 sm:px-7">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#92775F]">
                    The ShopSphere edit
                  </p>
                  <p className="mt-1 font-serif text-xl text-[#38271E] sm:text-2xl">
                    Everyday, elevated.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-[#E1D3C4] bg-[#FBF8F3]">
        <div className="mx-auto max-w-[1440px] px-5 py-14 sm:px-10 lg:px-16">
          <div className="mb-9 text-center">
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#A58265]">
              Explore the collection
            </p>
            <h2 className="mt-3 font-serif text-3xl text-[#38271E] sm:text-4xl">
              Shop by category
            </h2>
            <p className="mt-3 text-sm text-[#927B65]">
              A little something for every part of your life.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-4 lg:gap-5">
            {CATEGORIES.map(({ name, category, icon: Icon }) => (
              <Link
                key={name}
                to={`/products?category=${encodeURIComponent(category)}`}
                className="group flex flex-col items-center gap-4 border border-[#E8DED2] bg-[#F7F1E9] px-3 py-7 transition duration-300 hover:-translate-y-1 hover:border-[#A58265] hover:bg-white"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E9DCCB] text-[#76543E] transition group-hover:bg-[#65452F] group-hover:text-white">
                  <Icon className="h-5 w-5" strokeWidth={1.5} />
                </span>

                <span className="text-xs font-medium tracking-wide text-[#493426]">
                  {name}
                </span>

                <ArrowRight className="h-3.5 w-3.5 text-[#A58265] opacity-0 transition group-hover:opacity-100" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-10 sm:py-24 lg:px-16">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#A58265]">
              Handpicked for you
            </p>

            <h2 className="mt-3 font-serif text-3xl text-[#38271E] sm:text-4xl">
              Featured favourites
            </h2>

            <p className="mt-3 text-sm text-[#927B65]">
              Discover something you'll want to take home.
            </p>
          </div>

          <Link
            to="/products"
            className="group inline-flex w-fit items-center gap-2 border-b border-[#A58265] pb-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#65452F] transition hover:text-[#A58265]"
          >
            View all products
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="mt-10">
          {loading ? (
            <div className="flex items-center justify-center gap-3 py-20 text-sm text-[#806B59]">
              <Loader2 className="h-5 w-5 animate-spin text-[#76543E]" />
              Discovering products...
            </div>
          ) : error ? (
            <div className="border border-[#D9B7A9] bg-[#FBF4EF] p-8 text-center text-sm text-[#8A493B]">
              {error}
            </div>
          ) : products.length === 0 ? (
            <div className="border border-[#E5D9CC] bg-[#FBF8F3] p-12 text-center">
              <ShoppingBag className="mx-auto h-8 w-8 text-[#A58265]" />
              <p className="mt-4 font-serif text-xl text-[#65452F]">
                Something lovely is on its way.
              </p>
              <p className="mt-2 text-sm text-[#927B65]">
                No products available just yet.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard
                  key={getProductId(product)}
                  product={product}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="bg-[#E9DCCB]">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-16 sm:px-10 lg:grid-cols-4 lg:px-16">
          {BENEFITS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F4EDE3] text-[#76543E]">
                <Icon className="h-5 w-5" strokeWidth={1.5} />
              </span>

              <div>
                <h3 className="font-serif text-lg text-[#493426]">
                  {title}
                </h3>
                <p className="mt-1 text-xs leading-6 text-[#806B59]">
                  {text}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <footer className="bg-[#38271E] text-[#F4EDE3]">
        <div className="mx-auto max-w-[1440px] px-5 py-14 sm:px-10 lg:px-16">
          <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <Link
                to="/"
                className="font-serif text-3xl tracking-wide text-[#F4EDE3]"
              >
                ShopSphere.
              </Link>

              <p className="mt-5 max-w-sm text-sm leading-7 text-[#C8B5A1]">
                A thoughtfully designed shopping experience.
                Discover products for every part of your everyday life.
              </p>

              <div className="mt-7 flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-[#B99578]">
                <Sparkles className="h-4 w-4" />
                Discover. Explore. Enjoy.
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D9C3AC]">
                Explore
              </h4>

              <ul className="mt-5 space-y-4 text-sm text-[#C8B5A1]">
                <li>
                  <Link className="transition hover:text-white" to="/products">
                    All products
                  </Link>
                </li>
                <li>
                  <Link className="transition hover:text-white" to="/cart">
                    Shopping bag
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D9C3AC]">
                Your account
              </h4>

              <ul className="mt-5 space-y-4 text-sm text-[#C8B5A1]">
                <li>
                  <Link className="transition hover:text-white" to="/login">
                    Sign in
                  </Link>
                </li>
                <li>
                  <Link className="transition hover:text-white" to="/register">
                    Create account
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 border-t border-white/15 pt-7 text-center text-[10px] tracking-[0.12em] text-[#B49D87]">
            © {new Date().getFullYear()} SHOPSPHERE. ALL RIGHTS RESERVED.
          </div>
        </div>
      </footer>
    </main>
  );
}
