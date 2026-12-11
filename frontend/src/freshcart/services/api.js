// Use Vite's same-origin proxy in development, which forwards /api to Express.
// Deployments can override this with VITE_API_URL when the API has its own origin.
const API_URL = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");
const TOKEN_KEY = "freshcart:token";

async function request(path, options = {}) {
  const token = localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const content = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(content.message || `Request failed (${response.status}).`);
  return content;
}

export const api = {
  health: () => request("/health"),
  products: () => request("/products"),
  addProduct: (product) => request("/products", { method: "POST", body: JSON.stringify(product) }),
  updateProduct: (id, product) => request(`/products/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(product) }),
  deleteProduct: (id) => request(`/products/${encodeURIComponent(id)}`, { method: "DELETE" }),
  categories: () => request("/categories"),
  coupons: () => request("/coupons"),
  addCategory: (category) => request("/categories", { method: "POST", body: JSON.stringify(category) }),
  deleteCategory: (slug) => request(`/categories/${encodeURIComponent(slug)}`, { method: "DELETE" }),
  addCoupon: (coupon) => request("/coupons", { method: "POST", body: JSON.stringify(coupon) }),
  deleteCoupon: (code) => request(`/coupons/${encodeURIComponent(code)}`, { method: "DELETE" }),
  login: (credentials) => request("/auth/login", { method: "POST", body: JSON.stringify(credentials) }),
  googleLogin: (idToken) => request("/auth/google", { method: "POST", body: JSON.stringify({ idToken }) }),
  register: (details) => request("/auth/register", { method: "POST", body: JSON.stringify(details) }),
  me: () => request("/auth/me"),
  updateProfile: (details) => request("/auth/me", { method: "PATCH", body: JSON.stringify(details) }),
  addAddress: (address) => request("/auth/me/addresses", { method: "POST", body: JSON.stringify(address) }),
  deleteAddress: (id) => request(`/auth/me/addresses/${encodeURIComponent(id)}`, { method: "DELETE" }),
  forgotPassword: (email) => request("/auth/forgot-password", { method: "POST", body: JSON.stringify({ email }) }),
  resetPassword: (details) => request("/auth/reset-password", { method: "POST", body: JSON.stringify(details) }),
  getCart: () => request("/cart"),
  saveCart: (items) => request("/cart", { method: "PUT", body: JSON.stringify({ items }) }),
  clearCart: () => request("/cart", { method: "DELETE" }),
  orders: () => request("/orders"),
  placeOrder: (order) => request("/orders", { method: "POST", body: JSON.stringify(order) }),
  cancelOrder: (id) => request(`/orders/${encodeURIComponent(id)}/cancel`, { method: "PATCH" }),
  updateOrderStatus: (id, status) => request(`/orders/${encodeURIComponent(id)}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
  adminStats: () => request("/admin/stats"),
  deliveryPartners: () => request("/admin/delivery-partners"),
  assignDeliveryPartner: (id, deliveryPartnerId) => request(`/orders/${encodeURIComponent(id)}/assignment`, { method: "PATCH", body: JSON.stringify({ deliveryPartnerId }) }),
};

export function saveToken(token, remember = true) {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  if (token) (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token);
}
