import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, ShoppingBag, X } from "lucide-react";
import {
  useCart,
  saveCartForCurrentUser,
  clearActiveCart,
} from "../utils/helpers";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => Boolean(localStorage.getItem("accessToken"))
  );
  const [userRole, setUserRole] = useState(
    () => JSON.parse(localStorage.getItem("user") || "{}")?.role || "user"
  );

  const { count } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const syncAuth = () => {
      setIsLoggedIn(Boolean(localStorage.getItem("accessToken")));

      try {
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        setUserRole(user?.role || "user");
      } catch {
        setUserRole("user");
      }
    };

    window.addEventListener("authChange", syncAuth);
    window.addEventListener("storage", syncAuth);

    return () => {
      window.removeEventListener("authChange", syncAuth);
      window.removeEventListener("storage", syncAuth);
    };
  }, []);

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    saveCartForCurrentUser();
    clearActiveCart();

    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");

    window.dispatchEvent(new Event("authChange"));

    closeMenu();
    navigate("/", { replace: true });
  };

  const navLinkClass = ({ isActive }) =>
    `text-[10px] font-semibold uppercase tracking-[0.18em] transition ${
      isActive
        ? "text-[#65452F]"
        : "text-[#806B59] hover:text-[#65452F]"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-[#E5D9CC] bg-[#FFFCF8]/95 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between px-4 sm:px-8 lg:px-12">
        <Link
          to="/"
          onClick={closeMenu}
          className="font-serif text-2xl font-semibold tracking-wide text-[#38271E]"
        >
          ShopSphere<span className="text-[#A58265]">.</span>
        </Link>

        <nav className="hidden items-center gap-10 md:flex">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/products" className={navLinkClass}>
            Shop
          </NavLink>
        </nav>

        <div className="hidden items-center gap-7 md:flex">
          {!isLoggedIn ? (
            <>
              <Link to="/login" className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#806B59] hover:text-[#65452F]">
                Login
              </Link>
              <Link to="/register" className="bg-[#65452F] px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-white hover:bg-[#38271E]">
                Sign up
              </Link>
            </>
          ) : (
            <>
              {userRole === "admin" ? (
                <>
                  <Link to="/admin/dashboard" className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#806B59] hover:text-[#65452F]">
                    Dashboard
                  </Link>
                  <Link to="/admin/orders" className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#806B59] hover:text-[#65452F]">
                    Admin Orders
                  </Link>
                </>
              ) : (
                <Link to="/my-orders" className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#806B59] hover:text-[#65452F]">
                  My Orders
                </Link>
              )}
              <button onClick={handleLogout} className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#806B59] hover:text-[#65452F]">
                Logout
              </button>
            </>
          )}

          <Link to="/cart" aria-label={`Shopping bag with ${count} items`} className="relative text-[#65452F] hover:text-[#A58265]">
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#65452F] px-1 text-[9px] font-semibold text-white">
                {count > 99 ? "99+" : count}
              </span>
            )}
          </Link>
        </div>

        <div className="flex items-center gap-5 md:hidden">
          <Link to="/cart" aria-label={`Shopping bag with ${count} items`} className="relative text-[#65452F]">
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#65452F] px-1 text-[9px] font-semibold text-white">
                {count > 99 ? "99+" : count}
              </span>
            )}
          </Link>

          <button type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} className="text-[#65452F]">
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="border-t border-[#E5D9CC] bg-[#FFFCF8] px-6 py-6 md:hidden">
          <div className="flex flex-col gap-6">
            <NavLink to="/" end onClick={closeMenu} className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/products" onClick={closeMenu} className={navLinkClass}>
              Shop
            </NavLink>

            {!isLoggedIn ? (
              <>
                <NavLink to="/login" onClick={closeMenu} className={navLinkClass}>
                  Login
                </NavLink>
                <NavLink to="/register" onClick={closeMenu} className={navLinkClass}>
                  Sign up
                </NavLink>
              </>
            ) : (
              <>
                {userRole === "admin" ? (
                  <>
                    <NavLink to="/admin/dashboard" onClick={closeMenu} className={navLinkClass}>
                      Dashboard
                    </NavLink>
                    <NavLink to="/admin/orders" onClick={closeMenu} className={navLinkClass}>
                      Admin Orders
                    </NavLink>
                  </>
                ) : (
                  <NavLink to="/my-orders" onClick={closeMenu} className={navLinkClass}>
                    My Orders
                  </NavLink>
                )}
                <button onClick={handleLogout} className="text-left text-[10px] font-semibold uppercase tracking-[0.18em] text-[#806B59] hover:text-[#65452F]">
                  Logout
                </button>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
