import { useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowRight, ChevronRight, CircleUserRound, Heart, LogOut, Package, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { useStore } from "../StoreContext.jsx";
import { api } from "../services/api.js";
import { getGoogleFirebaseIdToken } from "../services/firebase.js";

const belongsToUser = (order, user) => order.userId
  ? String(order.userId) === String(user.id)
  : order.email === user.email;

function finishAuthRedirect({ account, requestState, products, addToCart, navigate, fallback }) {
  const cartAction = requestState?.cartAction;
  if (cartAction) {
    const product = products.find((item) => String(item.id) === String(cartAction.productId));
    if (product) addToCart(product, Math.max(1, Number(cartAction.quantity) || 1));
    navigate(requestState.from || "/", { replace: true });
    return;
  }
  navigate(fallback(account));
}

export function LoginPage() {
  const { login, googleLogin, addToCart, products, backendStatus } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const signInWithGoogle = async () => {
    setError(""); setIsSubmitting(true);
    try {
      const idToken = await getGoogleFirebaseIdToken();
      const user = await googleLogin(idToken, remember);
      finishAuthRedirect({ account: user, requestState: location.state, products, addToCart, navigate, fallback: (account) => account.role === "admin" ? "/admin" : account.role === "delivery" ? "/delivery" : "/" });
    } catch (signInError) {
      setError(signInError.message === "Failed to fetch" ? "Can't reach FreshCart. Make sure the backend and MongoDB are running." : signInError.message);
    } finally { setIsSubmitting(false); }
  };
  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      const user = await login(email.trim(), password, remember);
      finishAuthRedirect({ account: user, requestState: location.state, products, addToCart, navigate, fallback: (account) => account.role === "admin" ? "/admin" : account.role === "delivery" ? "/delivery" : "/" });
    } catch (submitError) {
      setError(submitError.message === "Failed to fetch" ? "Can't reach FreshCart. Make sure the backend and MongoDB are running." : submitError.message);
    } finally { setIsSubmitting(false); }
  };
  return <main className="auth-page"><section className="auth-story"><Link to="/" className="freshcart-logo"><span className="logo-mark"><span></span><span></span><span></span></span><span className="logo-word">Fresh<span>Cart</span><small>GROCERIES IN A JIFFY</small></span></Link><div><span className="section-eyebrow">WELCOME TO THE NEIGHBORHOOD</span><h1>Good groceries.<br />Good days.</h1><p>Sign in to find your favorites, check on an order and make everyday a little easier.</p><img src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=900&auto=format&fit=crop&q=88" alt="Fresh groceries ready for delivery" /></div><small>FRESH PICKS, DELIVERED WITH CARE</small></section><section className="auth-form-wrap"><form className="auth-card" onSubmit={submit}><span className="section-eyebrow">YOUR FRESHCART ACCOUNT</span><h1>Welcome back</h1><p>Sign in to get back to the good stuff.</p><label>Email address<input value={email} type="email" onChange={(event) => setEmail(event.target.value)} autoComplete="email" placeholder="you@example.com" required /></label><label>Password<input value={password} type="password" onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" placeholder="Enter password" required minLength={8} /></label><div className="auth-options"><label className="remember-row"><input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} /> Remember me</label><Link to="/forgot-password">Forgot password?</Link></div>{error && <p className="form-error" role="alert">{error}</p>}<button className="button button-dark auth-submit" type="submit" disabled={isSubmitting}>{isSubmitting ? "Signing you in…" : "Continue to FreshCart"} <ArrowRight size={16} /></button><div className="auth-divider"><span>or</span></div><GoogleSignInButton onClick={signInWithGoogle} disabled={isSubmitting} /><div className="auth-note"><ShieldCheck size={15} /> {backendStatus === "connected" ? "Your sign-in is protected with a secure account." : "Sign-in needs the API and MongoDB. Product browsing remains available while they reconnect."}</div><p className="auth-switch">New to FreshCart? <Link to="/register" state={location.state}>Create an account</Link></p><Link to="/" className="auth-back">← Back to shopping</Link></form></section></main>;
}

export function RegisterPage() {
  const { register, googleLogin, addToCart, products, backendStatus } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const signInWithGoogle = async () => {
    setError(""); setIsSubmitting(true);
    try {
      const idToken = await getGoogleFirebaseIdToken();
      const user = await googleLogin(idToken, true);
      finishAuthRedirect({ account: user, requestState: location.state, products, addToCart, navigate, fallback: () => "/account" });
    } catch (signInError) {
      setError(signInError.message === "Failed to fetch" ? "Can't reach FreshCart. Make sure the backend and MongoDB are running." : signInError.message);
    } finally { setIsSubmitting(false); }
  };
  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault();
    setError(""); setIsSubmitting(true);
    try {
      const user = await register(form);
      finishAuthRedirect({ account: user, requestState: location.state, products, addToCart, navigate, fallback: () => "/account" });
    }
    catch (submitError) { setError(submitError.message === "Failed to fetch" ? "Can't reach FreshCart. Make sure the backend and MongoDB are running." : submitError.message); }
    finally { setIsSubmitting(false); }
  };
  return <main className="auth-page"><section className="auth-story"><Link to="/" className="freshcart-logo"><span className="logo-mark"><span></span><span></span><span></span></span><span className="logo-word">Fresh<span>Cart</span><small>GROCERIES IN A JIFFY</small></span></Link><div><span className="section-eyebrow">A LITTLE MORE CONVENIENT</span><h1>Your grocery<br />list called.</h1><p>Make a FreshCart account and keep your everyday favorites close.</p><img src="https://images.unsplash.com/photo-1540420773420-3366772f4999?w=900&auto=format&fit=crop&q=88" alt="Fresh greens" /></div><small>MORE TIME FOR THE GOOD THINGS</small></section><section className="auth-form-wrap"><form className="auth-card" onSubmit={submit}><span className="section-eyebrow">JOIN THE NEIGHBORHOOD</span><h1>Create account</h1><p>It only takes a minute.</p><label>Full name<input name="name" value={form.name} onChange={change} autoComplete="name" required /></label><label>Email address<input name="email" type="email" value={form.email} onChange={change} autoComplete="email" required /></label><label>Create password<input name="password" type="password" value={form.password} onChange={change} autoComplete="new-password" minLength={8} required /></label>{error && <p className="form-error" role="alert">{error}</p>}<button className="button button-dark auth-submit" type="submit" disabled={isSubmitting}>{isSubmitting ? "Creating your account…" : "Create my account"} <ArrowRight size={16} /></button><div className="auth-divider"><span>or</span></div><GoogleSignInButton onClick={signInWithGoogle} disabled={isSubmitting} /><div className="auth-note"><ShieldCheck size={15} /> {backendStatus === "connected" ? "Your password is encrypted before it is stored." : "Account creation needs the API and MongoDB."}</div><p className="auth-switch">Already have an account? <Link to="/login" state={location.state}>Sign in</Link></p><Link to="/" className="auth-back">← Back to shopping</Link></form></section></main>;
}

function GoogleSignInButton({ onClick, disabled }) {
  return <button className="auth-google" type="button" onClick={onClick} disabled={disabled}>
    <svg aria-hidden="true" viewBox="0 0 48 48"><path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15Z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.6-5.1c-1.8 1.2-4.1 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44Z"/><path fill="#FBBC05" d="M12.6 27.7a12 12 0 0 1 0-7.4V15H5.8a20 20 0 0 0 0 18l6.8-5.3Z"/><path fill="#EA4335" d="M24 12.1c3 0 5.7 1 7.8 3.1l5.8-5.8A19.4 19.4 0 0 0 24 4 20 20 0 0 0 5.8 15l6.8 5.3c1.6-4.8 6.1-8.2 11.4-8.2Z"/></svg>
    Continue with Google
  </button>;
}

export function ForgotPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [sent, setSent] = useState(false);
  const [developmentResetPath, setDevelopmentResetPath] = useState("");
  const [error, setError] = useState("");
  const [working, setWorking] = useState(false);
  const submit = async (event) => {
    event.preventDefault(); setError(""); setWorking(true);
    try {
      if (token) await api.resetPassword({ token, password });
      else {
        const result = await api.forgotPassword(email);
        setDevelopmentResetPath(result.developmentResetPath || "");
      }
      setSent(true);
    } catch (requestError) { setError(requestError.message); }
    finally { setWorking(false); }
  };
  return <main className="page-container page-content forgot-page"><div className="forgot-card"><span className="section-eyebrow">ACCOUNT HELP</span><h1>{token ? "Choose a new password" : "Forgot your password?"}</h1><p>{token ? "Set a new password for your FreshCart account." : "Enter the email address on your account and we’ll send a reset link."}</p>{sent ? <div className="success-message">{token ? "Your password has been reset. Sign in with your new password." : <>If that email is registered, a password reset link will arrive shortly.{developmentResetPath && <p>Local development reset: <Link to={developmentResetPath}>Open reset form</Link></p>}</>}</div> : <form onSubmit={submit}>{token ? <label>New password<input type="password" autoComplete="new-password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} required /></label> : <label>Email address<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>}{error && <p className="form-error" role="alert">{error}</p>}<button className="button button-dark" type="submit" disabled={working}>{working ? "Please wait…" : token ? "Reset password" : "Send reset link"} <ArrowRight size={15} /></button></form>}<Link to="/login" className="auth-back">← Return to sign in</Link></div></main>;
}

export function AccountPage() {
  const { user, orders, wishlist, updateProfile, saveAddress, removeAddress, logout } = useStore();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [address, setAddress] = useState({ label: "Home", line: "", pin: "" });
  const [profileError, setProfileError] = useState("");
  const [addressError, setAddressError] = useState("");
  if (!user) return <main className="page-container page-content account-locked"><CircleUserRound size={42} /><h1>Your FreshCart account</h1><p>Sign in to manage your profile, saved items and orders.</p><Link className="button button-dark" to="/login">Sign in</Link></main>;
  const myOrders = orders.filter((order) => belongsToUser(order, user));
  const saveProfile = async (event) => {
    event.preventDefault(); setProfileError("");
    try { await updateProfile({ name: event.currentTarget.elements.name.value }); setEditing(false); }
    catch (error) { setProfileError(error.message); }
  };
  const submitAddress = async (event) => {
    event.preventDefault(); setAddressError("");
    try { await saveAddress(address); setAddress({ label: "Home", line: "", pin: "" }); }
    catch (error) { setAddressError(error.message); }
  };
  const deleteSavedAddress = async (id) => {
    setAddressError("");
    try { await removeAddress(id); }
    catch (error) { setAddressError(error.message); }
  };
  return <main className="page-container page-content">
    <div className="account-heading"><div className="avatar-circle">{user.name.slice(0, 1).toUpperCase()}</div><div><span className="section-eyebrow">YOUR FRESHCART SPACE</span><h1>Hello, {user.name.split(" ")[0]}.</h1><p>Good to see you back in the neighborhood.</p></div><button className="button button-outline logout-button" onClick={() => { logout(); navigate("/"); }}><LogOut size={15} /> Sign out</button></div>
    <div className="account-shortcuts"><Link to="/orders"><Package /><strong>My orders</strong><small>{myOrders.length} orders</small></Link><Link to="/wishlist"><Heart /><strong>Saved items</strong><small>{wishlist.length} favorites</small></Link><Link to="/shop"><ShoppingBagIcon /><strong>Shop again</strong><small>Find your favorites</small></Link></div>
    <div className="account-columns">
      <section className="account-card"><div className="section-heading"><div><span className="section-eyebrow">YOUR DETAILS</span><h2>Personal information</h2></div><button className="text-button" onClick={() => { setProfileError(""); setEditing((value) => !value); }}>{editing ? "Cancel" : "Edit"}</button></div>{editing ? <form className="profile-form" onSubmit={saveProfile}><label>Name<input name="name" defaultValue={user.name} required maxLength={80} /></label><label>Email<input type="email" value={user.email} readOnly /></label>{profileError && <p className="form-error" role="alert">{profileError}</p>}<button className="button button-green" type="submit">Save changes</button></form> : <><p><b>Name</b><span>{user.name}</span></p><p><b>Email</b><span>{user.email}</span></p><p><b>Account type</b><span>{user.role}</span></p></>}</section>
      <section className="account-card"><div className="section-heading"><div><span className="section-eyebrow">DROP-OFF SPOTS</span><h2>Delivery addresses</h2></div></div>{user.addresses?.length ? user.addresses.map((item) => <p key={item.id}><b>{item.label}</b><span>{item.line}, {item.pin}</span><button className="icon-delete" type="button" aria-label={`Remove ${item.label} address`} onClick={() => deleteSavedAddress(item.id)}><Trash2 size={14} /></button></p>) : <p className="account-empty">No saved addresses yet.</p>}<form className="address-form" onSubmit={submitAddress}><input aria-label="Address label" value={address.label} onChange={(event) => setAddress({ ...address, label: event.target.value })} placeholder="Home / Work" required /><input aria-label="Street address" value={address.line} onChange={(event) => setAddress({ ...address, line: event.target.value })} placeholder="Apartment, street" required /><input aria-label="PIN code" value={address.pin} onChange={(event) => setAddress({ ...address, pin: event.target.value })} placeholder="6-digit PIN" pattern="[0-9]{6}" maxLength={6} required /><button aria-label="Save address" className="icon-add" type="submit"><Plus size={17} /></button></form>{addressError && <p className="form-error" role="alert">{addressError}</p>}</section>
    </div>
    <section className="account-card account-recent"><div className="section-heading"><div><span className="section-eyebrow">YOUR RECENT DROPS</span><h2>Recent orders</h2></div><Link to="/orders">See all <ArrowRight size={14} /></Link></div>{myOrders.slice(0, 3).map((order) => <OrderRow key={order.id} order={order} />)}{!myOrders.length && <p className="account-empty">No orders yet. Your next grocery run is just around the corner.</p>}</section>
  </main>;
}

function ShoppingBagIcon() { return <Package />; }

export function OrdersPage() {
  const { user, orders } = useStore();
  const myOrders = user ? orders.filter((order) => belongsToUser(order, user)) : [];
  return <main className="page-container page-content"><div className="breadcrumb"><Link to="/account">My account</Link><ChevronRight size={13} /> My orders</div><div className="page-title-row"><div><span className="section-eyebrow">THE GOOD STUFF IS ON ITS WAY</span><h1>My orders</h1><p>Order history and delivery updates.</p></div></div>{!user ? <div className="empty-state"><p>Sign in to see your orders.</p><Link to="/login" className="button button-dark">Sign in</Link></div> : myOrders.length ? <div className="orders-list">{myOrders.map((order) => <OrderRow key={order.id} order={order} detailed />)}</div> : <div className="empty-state"><Package size={36} /><h2>No orders just yet</h2><p>Your next grocery run is a click away.</p><Link to="/shop" className="button button-dark">Shop groceries</Link></div>}</main>;
}

function OrderRow({ order, detailed = false }) {
  return <article className="order-row"><div className="order-icon"><Package size={19} /></div><div className="order-info"><strong>Order {order.id}</strong><span>{new Date(order.createdAt).toLocaleDateString()} · {order.items.length} items · ₹{order.total}</span><small>{order.items.map((item) => `${item.name} × ${item.quantity}`).join(", ")}</small></div><div className="order-end"><span className={`order-status status-${order.status.toLowerCase().replace(/\s+/g, "-")}`}>{order.status}</span><Link to={`/orders/${order.id}`}>Details <ArrowRight size={13} /></Link></div>{detailed && <div className="order-payment-info"><span>{order.paymentMethod}</span><span>{order.paymentStatus}</span><span>{order.address.line}, {order.address.pin}</span></div>}</article>;
}

export function OrderDetailPage() {
  const { id } = useParams();
  const { orders, user, updateOrderStatus } = useStore();
  const [cancelError, setCancelError] = useState("");
  const order = user ? orders.find((item) => item.id === id && belongsToUser(item, user)) : null;
  if (!order) return <main className="page-container page-content empty-state"><h1>Order not found</h1><Link className="button button-dark" to="/orders">Back to orders</Link></main>;
  const canCancel = ["Placed", "Confirmed"].includes(order.status);
  const cancel = async () => { setCancelError(""); try { await updateOrderStatus(order.id, "Cancelled"); } catch (error) { setCancelError(error.message || "This order could not be cancelled."); } };
  return <main className="page-container page-content"><div className="breadcrumb"><Link to="/orders">My orders</Link><ChevronRight size={13} /> {order.id}</div><div className="page-title-row"><div><span className="section-eyebrow">ORDER DETAILS</span><h1>{order.id}</h1><p>Placed on {new Date(order.createdAt).toLocaleString()}</p></div><span className="order-status">{order.status}</span></div><div className="order-detail-layout"><section className="account-card"><h2>Items in your order</h2>{order.items.map((item) => <div className="summary-item" key={item.productId}><span>{item.name}<small>× {item.quantity}</small></span><strong>₹{item.price * item.quantity}</strong></div>)}<div className="bill-total"><strong>Total</strong><strong>₹{order.total}</strong></div></section><section className="account-card"><h2>Delivery &amp; payment</h2><p><b>Delivery address</b><span>{order.address.line}, {order.address.pin}</span></p><p><b>Payment method</b><span>{order.paymentMethod} · {order.paymentStatus}</span></p><p><b>Delivery status</b><span>{order.status}</span></p>{cancelError && <p className="form-error" role="alert">{cancelError}</p>}{canCancel && <button className="button button-outline cancel-order" onClick={cancel}>Cancel order</button>}</section></div></main>;
}
