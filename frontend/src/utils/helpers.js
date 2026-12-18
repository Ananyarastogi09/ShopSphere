
import { useCallback, useEffect, useState } from "react";

const CURRENCY = "INR";
const LOCALE = "en-IN";

export const formatPrice = (value) =>
  new Intl.NumberFormat(LOCALE, {
    style: "currency",
    currency: CURRENCY,
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

export const getErrorMessage = (err, fallback = "Something went wrong.") => {
  if (!err) return fallback;

  if (err.response) {
    const d = err.response.data;

    if (Array.isArray(d?.errors) && d.errors.length) {
      return d.errors.map((e) => e.msg || e.message || e).join(", ");
    }

    return d?.message || d?.error || `${fallback} (${err.response.status})`;
  }

  if (err.request) {
    return "Cannot reach the server. Is the backend running on port 5000?";
  }

  return err.message || fallback;
};

const firstArray = (...candidates) =>
  candidates.find((c) => Array.isArray(c)) || [];

export const extractProducts = (body) =>
  firstArray(
    body?.data?.products,
    body?.data?.items,
    body?.data?.docs,
    body?.products,
    body?.items,
    body?.docs,
    body?.data,
    body
  );

export const extractPagination = (body, fallbackPage = 1, fallbackLimit = 12) => {
  const src = body?.pagination || body?.data?.pagination || body?.meta || body || {};

  const total =
    src.total ?? src.totalProducts ?? src.totalDocs ?? body?.total ?? null;

  const limit = Number(src.limit ?? fallbackLimit) || fallbackLimit;
  const page = Number(src.page ?? src.currentPage ?? fallbackPage) || fallbackPage;

  let totalPages = src.totalPages ?? src.pages ?? src.pageCount ?? null;

  if (totalPages == null && total != null) {
    totalPages = Math.ceil(total / limit);
  }

  return {
    page,
    limit,
    total,
    totalPages: Number(totalPages) || null,
  };
};

export const extractProduct = (body) =>
  body?.data?.product || body?.product || body?.data || body;

export const extractTokens = (body) => {
  const t = body?.data?.tokens || body?.tokens || body?.data || body || {};

  return {
    accessToken: t.accessToken || t.access_token || t.token || null,
    refreshToken: t.refreshToken || t.refresh_token || null,
    user: body?.data?.user || body?.user || t.user || null,
  };
};

export const getProductId = (p) => p?._id || p?.id;

export const getProductImages = (p) => {
  const raw = [
    ...(Array.isArray(p?.images) ? p.images : []),
    p?.image,
    p?.thumbnail,
  ].filter(Boolean);

  return raw
    .map((i) => (typeof i === "string" ? i : i?.url || i?.secure_url))
    .filter(Boolean);
};

const CART_KEY = "shopsphere_cart";
const CART_EVENT = "shopsphere:cart-updated";

const getCurrentUserId = () => {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    return user?._id || user?.id || null;
  } catch {
    return null;
  }
};

const getUserCartKey = (userId) => `shopsphere_cart_${userId}`;

export const readCart = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeCart = (items) => {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(items));

    const userId = getCurrentUserId();

    if (userId) {
      localStorage.setItem(getUserCartKey(userId), JSON.stringify(items));
    }
  } catch {
    return;
  }

  window.dispatchEvent(new Event(CART_EVENT));
};

export const saveCartForCurrentUser = () => {
  const userId = getCurrentUserId();

  if (!userId) return;

  try {
    localStorage.setItem(
      getUserCartKey(userId),
      JSON.stringify(readCart())
    );
  } catch {
    return;
  }
};

export const syncCartForUser = (user) => {
  const userId = user?._id || user?.id;

  if (!userId) return;

  try {
    const savedCart = JSON.parse(
      localStorage.getItem(getUserCartKey(userId)) || "[]"
    );

    localStorage.setItem(
      CART_KEY,
      JSON.stringify(Array.isArray(savedCart) ? savedCart : [])
    );
  } catch {
    localStorage.setItem(CART_KEY, "[]");
  }

  window.dispatchEvent(new Event(CART_EVENT));
};

export const clearActiveCart = () => {
  try {
    localStorage.setItem(CART_KEY, "[]");
  } catch {
    return;
  }

  window.dispatchEvent(new Event(CART_EVENT));
};

export const addToCart = (product, quantity = 1) => {
  const id = getProductId(product);

  if (!id) return;

  const stock = Number.isFinite(Number(product.stock))
    ? Number(product.stock)
    : Infinity;

  if (stock <= 0) return;

  const items = readCart();
  const existing = items.find((i) => i.id === id);
  const amount = Math.max(1, Math.floor(Number(quantity) || 1));

  if (existing) {
    existing.quantity = Math.min(existing.quantity + amount, stock);
    existing.stock = stock === Infinity ? null : stock;
  } else {
    items.push({
      id,
      name: product.name,
      brand: product.brand || "",
      price: Number(product.price) || 0,
      image: getProductImages(product)[0] || "",
      stock: stock === Infinity ? null : stock,
      quantity: Math.min(amount, stock),
    });
  }

  writeCart(items);
  return true;
};

export const setCartQuantity = (id, quantity) => {
  const items = readCart().map((i) => {
    if (i.id !== id) return i;

    const max = i.stock ?? Infinity;

    return {
      ...i,
      quantity: Math.max(1, Math.min(Number(quantity) || 1, max)),
    };
  });

  writeCart(items);
};

export const removeFromCart = (id) =>
  writeCart(readCart().filter((i) => i.id !== id));

export const clearCart = () => {
  const userId = getCurrentUserId();

  try {
    localStorage.setItem(CART_KEY, "[]");

    if (userId) {
      localStorage.setItem(getUserCartKey(userId), "[]");
    }
  } catch {
    return;
  }

  window.dispatchEvent(new Event(CART_EVENT));
};

export const useCart = () => {
  const [items, setItems] = useState(readCart);
  const sync = useCallback(() => setItems(readCart()), []);

  useEffect(() => {
    window.addEventListener(CART_EVENT, sync);
    window.addEventListener("storage", sync);

    return () => {
      window.removeEventListener(CART_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [sync]);

  const count = items.reduce((n, i) => n + i.quantity, 0);
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);

  return { items, count, subtotal };
};
