import { createContext, useContext, useEffect, useRef, useState } from "react";
import { categories as seedCategories, coupons, products as catalog, slugify } from "./data/catalog.js";
import { api, saveToken } from "./services/api.js";

const StoreContext = createContext(null);
const read = (key, fallback) => {
  try {
    const value = localStorage.getItem(`freshcart:${key}`);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

function fromApiOrder(order) {
  const subtotal = Number(order.subtotal ?? order.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0));
  return {
    id: String(order._id), userId: order.user ? String(order.user) : null, customer: order.customer.name, email: order.customer.email,
    address: { name: order.customer.name, email: order.customer.email, phone: order.customer.phone, line: order.customer.address, pin: order.customer.postalCode },
    items: order.items.map((item) => ({ id: item.productId, name: item.name, quantity: item.quantity, price: item.unitPrice })),
    subtotal, deliveryFee: order.deliveryFee || 0, discount: order.discount || 0, total: order.amount,
    paymentMethod: order.paymentMethod === "cod" ? "Cash on Delivery" : "Demo online payment",
    paymentStatus: order.paymentStatus === "paid" ? "Paid (demo)" : "Pay on delivery",
    status: order.status.replaceAll("_", " ").replace(/^./, (letter) => letter.toUpperCase()), createdAt: order.createdAt,
    deliveryPartnerId: order.deliveryPartner ? String(order.deliveryPartner) : "",
  };
}

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(() => read("products", catalog));
  const [categories, setCategories] = useState(() => read("categories", seedCategories));
  const [couponRules, setCouponRules] = useState(() => read("coupons", coupons));
  const [cart, setCart] = useState(() => read("cart", []));
  const [wishlist, setWishlist] = useState(() => read("wishlist", []));
  const [orders, setOrders] = useState(() => read("orders", []));
  const [user, setUser] = useState(null);
  const userRef = useRef(null);
  const [authLoading, setAuthLoading] = useState(() => Boolean(localStorage.getItem("freshcart:token") || sessionStorage.getItem("freshcart:token")));
  const [location, setLocation] = useState(() => read("location", "Indiranagar, Bengaluru"));
  const [couponCode, setCouponCode] = useState(() => read("coupon", ""));
  const [backendStatus, setBackendStatus] = useState("checking");
  const [adminStats, setAdminStats] = useState(null);
  const [deliveryPartners, setDeliveryPartners] = useState([]);
  const backendStatusRef = useRef("checking");
  const cartLoading = useRef(false);
  const cartHydratedForNextUser = useRef(false);

  useEffect(() => {
    let active = true;
    let checking = false;

    const refreshCatalog = async () => {
      const [remoteProducts, remoteCategories, remoteCoupons] = await Promise.allSettled([
        api.products(), api.categories(), api.coupons(),
      ]);
      if (!active) return;
      if (remoteProducts.status === "fulfilled" && remoteProducts.value.length) setProducts(remoteProducts.value);
      if (remoteCategories.status === "fulfilled" && remoteCategories.value.length) setCategories(remoteCategories.value);
      if (remoteCoupons.status === "fulfilled") setCouponRules(remoteCoupons.value);
    };

    const checkBackend = async () => {
      if (checking) return;
      checking = true;
      try {
        await api.health();
        if (!active) return;
        if (backendStatusRef.current !== "connected") await refreshCatalog();
        backendStatusRef.current = "connected";
        setBackendStatus("connected");
      } catch {
        if (active) {
          backendStatusRef.current = "offline";
          setBackendStatus("offline");
        }
      } finally {
        checking = false;
      }
    };

    void checkBackend();
    const intervalId = window.setInterval(checkBackend, 10_000);
    return () => { active = false; window.clearInterval(intervalId); };
  }, []);

  useEffect(() => {
    if (!user || (!localStorage.getItem("freshcart:token") && !sessionStorage.getItem("freshcart:token")) || backendStatus !== "connected") {
      cartLoading.current = false;
      return;
    }
    let active = true;
    if (cartHydratedForNextUser.current) {
      cartHydratedForNextUser.current = false;
      cartLoading.current = false;
    } else {
      cartLoading.current = true;
      api.getCart().then((remoteCart) => {
        if (!active) return;
        if (remoteCart.length) setCart(remoteCart.map((line) => ({ id: line.productId, quantity: line.quantity })));
        cartLoading.current = false;
      }).catch(() => { if (active) cartLoading.current = false; });
    }
    api.orders().then((remoteOrders) => { if (active) setOrders(remoteOrders.map(fromApiOrder)); }).catch(() => {});
    return () => { active = false; };
  }, [user, backendStatus]);

  useEffect(() => {
    if (user?.role !== "admin" || backendStatus !== "connected") return;
    let active = true;
    api.adminStats().then((stats) => { if (active) setAdminStats(stats); }).catch(() => {});
    api.deliveryPartners().then((partners) => { if (active) setDeliveryPartners(partners); }).catch(() => {});
    return () => { active = false; };
  }, [user, backendStatus]);

  useEffect(() => {
    if (!user || cartLoading.current || backendStatus !== "connected") return;
    api.saveCart(cart).catch(() => {});
  }, [cart, user, backendStatus]);

  useEffect(() => {
    const token = localStorage.getItem("freshcart:token") || sessionStorage.getItem("freshcart:token");
    if (!token) return;
    let active = true;
    api.me().then(({ user: account }) => { if (active) { userRef.current = account; setUser(account); } })
      .catch(() => { if (active) { saveToken(null); userRef.current = null; setUser(null); } })
      .finally(() => { if (active) setAuthLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    localStorage.setItem("freshcart:products", JSON.stringify(products));
    localStorage.setItem("freshcart:categories", JSON.stringify(categories));
    localStorage.setItem("freshcart:coupons", JSON.stringify(couponRules));
    localStorage.setItem("freshcart:cart", JSON.stringify(cart));
    localStorage.setItem("freshcart:wishlist", JSON.stringify(wishlist));
    localStorage.setItem("freshcart:orders", JSON.stringify(orders));
    localStorage.setItem("freshcart:location", JSON.stringify(location));
    localStorage.setItem("freshcart:coupon", JSON.stringify(couponCode));
  }, [products, categories, couponRules, cart, wishlist, orders, user, location, couponCode]);

  const addToCart = (product, quantity = 1) => {
    if (!userRef.current) return false;
    setCart((current) => {
      const existing = current.find((line) => line.id === product.id);
      return existing
        ? current.map((line) => line.id === product.id ? { ...line, quantity: line.quantity + quantity } : line)
        : [...current, { id: product.id, quantity }];
    });
    return true;
  };
  const setQuantity = (productId, quantity) => {
    const currentQuantity = cart.find((line) => line.id === productId)?.quantity || 0;
    if (!userRef.current && quantity > currentQuantity) return false;
    setCart((current) => quantity < 1
      ? current.filter((line) => line.id !== productId)
      : current.map((line) => line.id === productId ? { ...line, quantity } : line));
    return true;
  };
  const removeFromCart = (productId) => setCart((current) => current.filter((line) => line.id !== productId));
  const toggleWishlist = (productId) => setWishlist((current) => current.includes(productId)
    ? current.filter((id) => id !== productId)
    : [...current, productId]);

  const cartLines = cart.map((line) => {
    const product = products.find((item) => item.id === line.id);
    return product ? { ...product, quantityInCart: line.quantity } : null;
  }).filter(Boolean);
  const subtotal = cartLines.reduce((sum, item) => sum + item.price * item.quantityInCart, 0);
  const deliveryFee = subtotal === 0 || subtotal >= 499 ? 0 : 25;
  const appliedCoupon = couponRules.find((coupon) => coupon.code === couponCode.toUpperCase() && subtotal >= coupon.min);
  const discount = appliedCoupon
    ? Math.min(subtotal, appliedCoupon.type === "percent" ? Math.round(subtotal * appliedCoupon.value / 100) : appliedCoupon.value)
    : 0;
  const total = Math.max(0, subtotal + deliveryFee - discount);

  const hydrateCartBeforeAuthState = async () => {
    try {
      const remoteCart = await api.getCart();
      setCart(remoteCart.map((line) => ({ id: line.productId, quantity: line.quantity })));
      cartHydratedForNextUser.current = true;
    } catch {
      cartHydratedForNextUser.current = false;
    }
  };

  const login = async (email, password, remember = false) => {
    const result = await api.login({ email, password });
    saveToken(result.token, remember);
    await hydrateCartBeforeAuthState();
    userRef.current = result.user;
    setUser(result.user);
    return result.user;
  };
  const googleLogin = async (idToken, remember = true) => {
    const result = await api.googleLogin(idToken);
    saveToken(result.token, remember);
    await hydrateCartBeforeAuthState();
    userRef.current = result.user;
    setUser(result.user);
    return result.user;
  };
  const register = async (details) => {
    const result = await api.register(details);
    saveToken(result.token, true);
    await hydrateCartBeforeAuthState();
    userRef.current = result.user;
    setUser(result.user);
    return result.user;
  };
  const logout = () => { saveToken(null); userRef.current = null; setUser(null); };
  const updateProfile = async (changes) => {
    const result = await api.updateProfile(changes);
    userRef.current = result.user;
    setUser(result.user);
  };
  const saveAddress = async (address) => {
    const result = await api.addAddress(address);
    userRef.current = result.user;
    setUser(result.user);
  };
  const removeAddress = async (addressId) => {
    const result = await api.deleteAddress(addressId);
    userRef.current = result.user;
    setUser(result.user);
  };
  const placeOrder = async ({ address, paymentMethod }) => {
    if (backendStatus === "connected") {
      const result = await api.placeOrder({
        customer: { name: address.name, email: address.email, phone: address.phone, address: address.line, postalCode: address.pin },
        items: cartLines.map((item) => ({ productId: item.id, quantity: item.quantityInCart })),
        paymentMethod: paymentMethod === "Cash on Delivery" ? "cod" : "demo", couponCode: appliedCoupon?.code || "",
      });
      const order = fromApiOrder(result);
      setOrders((current) => [order, ...current.filter((item) => item.id !== order.id)]);
      setCart([]);
      setCouponCode("");
      return order;
    }
    const order = {
      id: `FC-${Date.now().toString().slice(-8)}`,
      userId: user?.id || null,
      customer: user?.name || address.name,
      email: user?.email || address.email,
      address,
      items: cartLines.map((item) => ({ productId: item.id, name: item.name, quantity: item.quantityInCart, price: item.price })),
      subtotal,
      deliveryFee,
      discount,
      total,
      paymentMethod,
      paymentStatus: paymentMethod === "Demo online payment" ? "Paid (demo)" : "Pay on delivery",
      status: "Placed",
      createdAt: new Date().toISOString(),
      isLocalDemo: true,
    };
    setOrders((current) => [order, ...current]);
    setCart([]);
    setCouponCode("");
    return order;
  };
  const updateOrderStatus = async (orderId, status) => {
    if (backendStatus === "connected" && status !== "Cancelled") {
      const apiStatus = status.toLowerCase().replaceAll(" ", "_");
      const updated = fromApiOrder(await api.updateOrderStatus(orderId, apiStatus));
      setOrders((current) => current.map((order) => order.id === orderId ? updated : order));
      return;
    }
    if (status === "Cancelled" && backendStatus === "connected") {
      try {
        const result = user?.role === "customer"
          ? await api.cancelOrder(orderId)
          : await api.updateOrderStatus(orderId, "cancelled");
        const cancelled = fromApiOrder(result);
        setOrders((current) => current.map((order) => order.id === orderId ? cancelled : order));
        return;
      } catch (error) {
        const localDemoOrder = orders.some((order) => order.id === orderId && order.isLocalDemo);
        if (!localDemoOrder) throw error;
      }
    }
    setOrders((current) => current.map((order) => order.id === orderId ? { ...order, status } : order));
  };
  const assignDeliveryPartner = async (orderId, deliveryPartnerId) => {
    await api.assignDeliveryPartner(orderId, deliveryPartnerId || null);
    setOrders((current) => current.map((order) => order.id === orderId ? { ...order, deliveryPartnerId: deliveryPartnerId || "" } : order));
  };
  const addProduct = async (product) => {
    const draft = { ...product, id: product.id || `new-${Date.now()}`, rating: Number(product.rating) || 4.5 };
    const saved = backendStatus === "connected" ? await api.addProduct(draft) : draft;
    setProducts((current) => [saved, ...current]);
  };
  const updateProduct = async (id, changes) => {
    const existing = products.find((product) => product.id === id);
    const updated = backendStatus === "connected" ? await api.updateProduct(id, { ...existing, ...changes }) : { ...existing, ...changes };
    setProducts((current) => current.map((product) => product.id === id ? updated : product));
  };
  const deleteProduct = async (id) => {
    if (backendStatus === "connected") await api.deleteProduct(id);
    setProducts((current) => current.filter((product) => product.id !== id));
  };
  const addCategory = async (name) => {
    if (categories.some((category) => category.name.toLowerCase() === name.toLowerCase())) return;
    const draft = { name, slug: slugify(name), note: "Everyday picks", image: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=85" };
    const saved = backendStatus === "connected" ? await api.addCategory(draft) : draft;
    setCategories((current) => [...current, saved]);
  };
  const deleteCategory = async (slug) => {
    const category = categories.find((item) => item.slug === slug);
    if (category && products.some((product) => product.category === category.name)) throw new Error("Move or remove this category's products before deleting it.");
    if (backendStatus === "connected") await api.deleteCategory(slug);
    setCategories((current) => current.filter((category) => category.slug !== slug));
  };
  const addCoupon = async (coupon) => {
    const saved = backendStatus === "connected" ? await api.addCoupon(coupon) : coupon;
    setCouponRules((current) => [...current.filter((item) => item.code !== coupon.code), saved]);
  };
  const removeCoupon = async (code) => {
    if (backendStatus === "connected") await api.deleteCoupon(code);
    setCouponRules((current) => current.filter((coupon) => coupon.code !== code));
    if (couponCode.toUpperCase() === code.toUpperCase()) setCouponCode("");
  };

  const value = {
    products, categories, cart, cartLines, cartCount: cart.reduce((sum, line) => sum + line.quantity, 0), wishlist, orders, user, authLoading, location,
    setLocation, addToCart, setQuantity, removeFromCart, toggleWishlist, subtotal, deliveryFee, discount, total,
    couponCode, setCouponCode, couponRules, appliedCoupon, login, googleLogin, register, logout, updateProfile, saveAddress, removeAddress, placeOrder, updateOrderStatus, assignDeliveryPartner, adminStats, deliveryPartners,
    addProduct, updateProduct, deleteProduct, addCategory, deleteCategory, addCoupon, removeCoupon, backendStatus,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore must be used inside StoreProvider");
  return store;
}
