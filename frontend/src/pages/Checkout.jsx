import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, LockKeyhole, ShieldCheck, ShoppingBasket } from "lucide-react";
import { clearCart, readCart } from "../utils/cart.js";
import "./Checkout.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:5000";

async function readResponse(response) {
  const text = await response.text();
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    throw new Error(`Checkout service returned an invalid response (HTTP ${response.status}).`);
  }
}

function loadRazorpayCheckout() {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-razorpay-checkout]');
    if (existing) {
      existing.addEventListener("load", resolve, { once: true });
      existing.addEventListener("error", () => reject(new Error("Unable to load secure online checkout.")), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.dataset.razorpayCheckout = "true";
    script.onload = resolve;
    script.onerror = () => reject(new Error("Unable to load secure online checkout."));
    document.body.appendChild(script);
  });
}

function Checkout() {
  const [cart, setCart] = useState(() => readCart());
  const [customer, setCustomer] = useState({ name: "", email: "", phone: "", address: "", postalCode: "" });
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [razorpayEnabled, setRazorpayEnabled] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE_URL}/api/payments/config`)
      .then(readResponse)
      .then((config) => { if (active) setRazorpayEnabled(Boolean(config.razorpayEnabled)); })
      .catch(() => { if (active) setRazorpayEnabled(false); });
    return () => { active = false; };
  }, []);

  const cartLines = useMemo(() => {
    const grouped = new Map();
    for (const item of cart) {
      const line = grouped.get(item.id) || { ...item, quantity: 0 };
      line.quantity += 1;
      grouped.set(item.id, line);
    }
    return [...grouped.values()];
  }, [cart]);
  const subtotal = cartLines.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const updateCustomer = (event) => {
    setCustomer((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const finishOrder = (order, method) => {
    clearCart();
    setCart([]);
    setConfirmation({ id: order.orderId, method, amount: order.amount });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!cartLines.length) return;
    setMessage("");
    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/payments/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer,
          paymentMethod,
          items: cartLines.map((item) => ({ productId: item.id, quantity: item.quantity })),
        }),
      });
      const order = await readResponse(response);
      if (!response.ok) throw new Error(order.message || `Order service returned HTTP ${response.status}.`);

      if (paymentMethod === "cod") {
        finishOrder(order, "cod");
        return;
      }

      await loadRazorpayCheckout();
      const checkout = new window.Razorpay({
        key: order.key,
        amount: order.amount,
        currency: order.currency,
        name: "Fresh Mart",
        description: "Fresh groceries order",
        order_id: order.razorpayOrderId,
        prefill: order.customer,
        theme: { color: "#367a43" },
        handler: async (payment) => {
          setIsSubmitting(true);
          try {
            const verifyResponse = await fetch(`${API_BASE_URL}/api/payments/verify`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ orderId: order.orderId, ...payment }),
            });
            const verified = await readResponse(verifyResponse);
            if (!verifyResponse.ok) throw new Error(verified.message || "Payment could not be verified.");
            finishOrder(verified, "razorpay");
          } catch (error) {
            setMessage(error.message);
          } finally {
            setIsSubmitting(false);
          }
        },
        modal: { ondismiss: () => setMessage("Payment was not completed. Your cart is still saved; you can try again.") },
      });
      checkout.on("payment.failed", (failure) => {
        setMessage(failure.error?.description || "Payment failed. Your cart is still saved; please try again.");
      });
      setIsSubmitting(false);
      checkout.open();
    } catch (error) {
      setMessage(error instanceof TypeError
        ? `Can't reach the checkout service at ${API_BASE_URL}. Make sure the backend is running.`
        : error.message);
      setIsSubmitting(false);
    }
  };

  return (
    <main className="checkout-page">
      <header className="checkout-header">
        <Link to="/" className="checkout-brand"><ShoppingBasket aria-hidden="true" /> FRESH MART</Link>
        <span><LockKeyhole size={15} aria-hidden="true" /> Secure checkout</span>
      </header>

      <div className="checkout-layout">
        <section className="checkout-main">
          {confirmation ? (
            <div className="checkout-confirmation">
              <CheckCircle2 size={48} aria-hidden="true" />
              <p className="checkout-eyebrow">ORDER PLACED</p>
              <h1>Thank you for shopping with us.</h1>
              <p>Order reference: <strong>{confirmation.id}</strong></p>
              <p>{confirmation.method === "cod" ? "Pay cash when your order is delivered." : "Your online payment has been verified."}</p>
              <Link to="/shop" className="checkout-submit">Continue shopping</Link>
            </div>
          ) : cartLines.length === 0 ? (
            <div className="checkout-empty">
              <h1>Your cart is empty</h1>
              <p>Add products before checking out.</p>
              <Link to="/shop" className="checkout-submit">Browse products</Link>
            </div>
          ) : (
            <>
              <Link to="/shop" className="checkout-back"><ArrowLeft size={16} /> Back to shop</Link>
              <p className="checkout-eyebrow">FRESH MART CHECKOUT</p>
              <h1>Delivery details</h1>

              <form className="checkout-form" onSubmit={handleSubmit}>
                <div className="checkout-fields">
                  <label>Full name<input name="name" value={customer.name} onChange={updateCustomer} autoComplete="name" required maxLength={100} /></label>
                  <label>Email address<input name="email" type="email" value={customer.email} onChange={updateCustomer} autoComplete="email" required /></label>
                  <label>Phone number<input name="phone" type="tel" value={customer.phone} onChange={updateCustomer} autoComplete="tel" required /></label>
                  <label>PIN code<input name="postalCode" inputMode="numeric" pattern="[0-9]{6}" value={customer.postalCode} onChange={updateCustomer} autoComplete="postal-code" required maxLength={6} /></label>
                  <label className="checkout-address">Delivery address<textarea name="address" value={customer.address} onChange={updateCustomer} autoComplete="street-address" rows={3} required maxLength={400} /></label>
                </div>

                <fieldset className="checkout-payments">
                  <legend>Payment method</legend>
                  <label className={`checkout-payment-option ${paymentMethod === "cod" ? "selected" : ""}`}>
                    <input type="radio" name="paymentMethod" value="cod" checked={paymentMethod === "cod"} onChange={() => setPaymentMethod("cod")} />
                    <span><strong>Cash on Delivery</strong><small>Pay when your order arrives</small></span>
                  </label>
                  <label className={`checkout-payment-option ${paymentMethod === "razorpay" ? "selected" : ""} ${!razorpayEnabled ? "unavailable" : ""}`}>
                    <input type="radio" name="paymentMethod" value="razorpay" checked={paymentMethod === "razorpay"} onChange={() => setPaymentMethod("razorpay")} disabled={!razorpayEnabled} />
                    <span><strong>UPI, cards &amp; more</strong><small>{razorpayEnabled ? "Secure online payment by Razorpay" : "Online payments need Razorpay test keys in backend/.env"}</small></span>
                  </label>
                </fieldset>

                {message && <p className="checkout-notice" role="alert">{message}</p>}
                <button type="submit" className="checkout-submit" disabled={isSubmitting}>
                  {isSubmitting ? "Please wait…" : paymentMethod === "cod" ? "Place order" : `Pay ₹${subtotal.toFixed(2)}`}
                </button>
                <p className="checkout-secure-note"><ShieldCheck size={15} /> Online payments are handled by Razorpay. Card details are never stored on this site.</p>
              </form>
            </>
          )}
        </section>

        {!confirmation && cartLines.length > 0 && (
          <aside className="checkout-summary">
            <h2>Your order</h2>
            <ul>
              {cartLines.map((item) => (
                <li key={item.id}>
                  <span>{item.name} <small>× {item.quantity}</small></span>
                  <strong>₹{(item.price * item.quantity).toFixed(2)}</strong>
                </li>
              ))}
            </ul>
            <div className="checkout-total"><span>Subtotal</span><strong>₹{subtotal.toFixed(2)}</strong></div>
            <p>Final prices are verified by the store when your order is placed.</p>
          </aside>
        )}
      </div>
    </main>
  );
}

export default Checkout;
