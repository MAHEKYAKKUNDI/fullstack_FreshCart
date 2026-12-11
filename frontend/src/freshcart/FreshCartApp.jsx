import { useEffect } from "react";
import { BrowserRouter, Link, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { ArrowUp } from "lucide-react";
import { StoreProvider } from "./StoreContext.jsx";
import { useStore } from "./StoreContext.jsx";
import SiteHeader from "./components/SiteHeader.jsx";
import SiteFooter from "./components/SiteFooter.jsx";
import { AccountPage, ForgotPasswordPage, LoginPage, OrderDetailPage, OrdersPage, RegisterPage } from "./pages/AccountPages.jsx";
import { AdminDashboardPage, DeliveryDashboardPage } from "./pages/OperationsPages.jsx";
import { BrowsePage, CartPage, CategoriesPage, CheckoutPage, ConfirmationPage, HomePage, OffersPage, ProductPage, SearchPage, ServicePage, WishlistPage } from "./pages/ShopPages.jsx";

function StoreLayout() {
  const location = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: "auto" }); }, [location.pathname, location.search]);
  return <><a href="#main-content" className="skip-link">Skip to content</a><SiteHeader /><div id="main-content"><Outlet /></div><SiteFooter /><a href="#top" className="back-to-top" aria-label="Back to top" onClick={(event) => { event.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}><ArrowUp size={16} /></a></>;
}

function NotFoundPage() {
  return <main className="page-container page-content empty-state"><span className="section-eyebrow">OOPS, WRONG AISLE</span><h1>We couldn't find that page.</h1><p>Let's get you back to the good stuff.</p><Link to="/" className="button button-dark">Back to FreshCart</Link></main>;
}

function RoleRoute({ role, children }) {
  const { user, authLoading } = useStore();
  if (authLoading) return <main className="page-container page-content empty-state" aria-live="polite" aria-busy="true"><p>Checking your FreshCart account…</p></main>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to="/account" replace />;
  return children;
}

export default function FreshCartApp() {
  return <StoreProvider><BrowserRouter><Routes><Route element={<StoreLayout />}>
    <Route index element={<HomePage />} />
    <Route path="shop" element={<BrowsePage />} />
    <Route path="categories" element={<CategoriesPage />} />
    <Route path="category/:slug" element={<BrowsePage />} />
    <Route path="search" element={<SearchPage />} />
    <Route path="product/:id" element={<ProductPage />} />
    <Route path="offers" element={<OffersPage />} />
    <Route path="help/:topic" element={<ServicePage />} />
    <Route path="cart" element={<CartPage />} />
    <Route path="checkout" element={<CheckoutPage />} />
    <Route path="order-confirmation/:id" element={<ConfirmationPage />} />
    <Route path="wishlist" element={<WishlistPage />} />
    <Route path="login" element={<LoginPage />} />
    <Route path="register" element={<RegisterPage />} />
    <Route path="forgot-password" element={<ForgotPasswordPage />} />
    <Route path="account" element={<AccountPage />} />
    <Route path="orders" element={<OrdersPage />} />
    <Route path="orders/:id" element={<OrderDetailPage />} />
    <Route path="admin" element={<RoleRoute role="admin"><AdminDashboardPage /></RoleRoute>} />
    <Route path="delivery" element={<RoleRoute role="delivery"><DeliveryDashboardPage /></RoleRoute>} />
    <Route path="*" element={<NotFoundPage />} />
  </Route></Routes></BrowserRouter></StoreProvider>;
}
