import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock3, Leaf, RefreshCw, ShieldCheck, ShoppingBasket, Truck } from "lucide-react";
import "./ServiceInfo.css";

const servicePages = {
  delivery: {
    title: "Same Day Delivery",
    subtitle: "Fresh essentials, delivered when you need them.",
    Icon: Truck,
    points: [
      "Choose from the available delivery slots during checkout.",
      "Same day options depend on your delivery address and order time.",
      "Your selected slot and order updates appear with your order details.",
    ],
  },
  freshness: {
    title: "Freshness Guarantee",
    subtitle: "We want your groceries to arrive in great condition.",
    Icon: Leaf,
    points: [
      "Review your items when your order arrives.",
      "If an item arrives damaged or is not fresh, contact support with your order details.",
      "We will help review the issue and explain the available resolution.",
    ],
  },
  payments: {
    title: "Secure Payments",
    subtitle: "Review your payment options safely at checkout.",
    Icon: ShieldCheck,
    points: [
      "Available payment methods are shown during checkout.",
      "Check the order total and payment method before confirming an order.",
      "Never share your password, PIN, or one-time verification code with anyone.",
    ],
  },
  returns: {
    title: "Easy Returns",
    subtitle: "We are here to help if there is a problem with your order.",
    Icon: RefreshCw,
    points: [
      "Keep your order details handy when reporting a problem.",
      "Contact support as soon as possible if an item is missing or damaged.",
      "Our team will review the order and guide you through the next steps.",
    ],
  },
};

function ServiceInfo() {
  const { service } = useParams();
  const page = servicePages[service];

  if (!page) {
    return (
      <main className="service-page">
        <Link to="/" className="service-brand"><ShoppingBasket /> FRESH MART</Link>
        <section className="service-card">
          <h1>Information not found</h1>
          <p>This Fresh Mart service page is not available.</p>
          <Link to="/" className="service-back"><ArrowLeft size={16} /> Back to home</Link>
        </section>
      </main>
    );
  }

  const Icon = page.Icon;

  return (
    <main className="service-page">
      <header className="service-header">
        <Link to="/" className="service-brand"><ShoppingBasket aria-hidden="true" /> FRESH MART</Link>
        <Link to="/shop" className="service-shop-link">Shop products <ArrowRight size={16} /></Link>
      </header>

      <section className="service-card">
        <Link to="/" className="service-back"><ArrowLeft size={16} /> Back to home</Link>
        <div className="service-icon"><Icon size={30} aria-hidden="true" /></div>
        <p className="service-eyebrow">FRESH MART CUSTOMER CARE</p>
        <h1>{page.title}</h1>
        <p className="service-subtitle">{page.subtitle}</p>
        <ul>
          {page.points.map((point) => (
            <li key={point}><CheckCircle2 size={18} aria-hidden="true" /><span>{point}</span></li>
          ))}
        </ul>
        <div className="service-note">
          <Clock3 size={18} aria-hidden="true" />
          <p>Delivery, payment, and return options are confirmed with your order. This page provides service information; checkout and order support require the store's connected services.</p>
        </div>
        <Link to="/shop" className="service-cta">Browse groceries <ArrowRight size={17} /></Link>
      </section>
    </main>
  );
}

export default ServiceInfo;
