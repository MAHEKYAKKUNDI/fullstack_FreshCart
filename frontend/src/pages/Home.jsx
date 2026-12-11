
import { useState } from "react";
import { Link } from "react-router-dom";
import "./Home.css";
import { addCartItem, readCart } from "../utils/cart.js";
import {
  ShoppingBasket, Search, UserRound, Heart, ShoppingCart,
  Truck, Leaf, ShieldCheck, RefreshCw, Star, Plus
} from "lucide-react";

const categories = [
  { name: "Fresh Fruits", shopCategory: "Fruits", image: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=500&auto=format&fit=crop&q=85" },
  { name: "Fresh Vegetables", shopCategory: "Vegetables", image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500&auto=format&fit=crop&q=85" },
  { name: "Dairy & Eggs", shopCategory: "Dairy", image: "https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=500&auto=format&fit=crop&q=85" },
  { name: "Rice & Grains", shopCategory: "Rice & Grains", image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500&auto=format&fit=crop&q=85" },
  { name: "Snacks & Chocolates", shopCategory: "Snacks", image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=500&auto=format&fit=crop&q=85" },
  { name: "Bakery", shopCategory: "Bakery", image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500&auto=format&fit=crop&q=85" }
];

const products = [
  {
    id: 1, name: "Fresh Red Apples", quantity: "1 Kg",
    price: 120, oldPrice: 150, rating: "4.9",
    image: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=500&auto=format&fit=crop&q=85",
    tag: "BEST SELLER"
  },
  {
    id: 2, name: "Fresh Bananas", quantity: "1 Dozen",
    price: 50, oldPrice: 65, rating: "4.8",
    image: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=500&auto=format&fit=crop&q=85"
  },
  {
    id: 103, name: "Fresh Blueberries", quantity: "125 g",
    price: 199, oldPrice: 249, rating: "4.8",
    image: "https://images.unsplash.com/photo-1498557850523-fd3d118b962e?w=500&auto=format&fit=crop&q=85"
  },
  {
    id: 4, name: "Fresh Milk", quantity: "1 L",
    price: 65, oldPrice: 75, rating: "4.9",
    image: "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=500&auto=format&fit=crop&q=85"
  },
  {
    id: 5, name: "Basmati Rice", quantity: "1 Kg",
    price: 145, oldPrice: 175, rating: "4.7",
    image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500&auto=format&fit=crop&q=85"
  },
  {
    id: 106, name: "Sunflower Oil", quantity: "1 L",
    price: 155, oldPrice: 180, rating: "4.8",
    image: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500&auto=format&fit=crop&q=85"
  },
  {
    id: 7, name: "Fresh Tomatoes", quantity: "1 Kg",
    price: 40, oldPrice: 55, rating: "4.6",
    image: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=500&auto=format&fit=crop&q=85"
  },
  {
    id: 8, name: "Fresh Broccoli", quantity: "500 g",
    price: 60, oldPrice: 80, rating: "4.7",
    image: "https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=500&auto=format&fit=crop&q=85"
  },
  {
    id: 9, name: "Fresh Strawberries", quantity: "250 g",
    price: 90, oldPrice: 120, rating: "4.8",
    image: "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=500&auto=format&fit=crop&q=85"
  },
  {
    id: 10, name: "Fresh Carrots", quantity: "1 Kg",
    price: 45, oldPrice: 60, rating: "4.7",
    image: "https://images.unsplash.com/photo-1445282768818-728615cc910a?w=500&auto=format&fit=crop&q=85"
  },
  {
    id: 111, name: "Fresh Bread", quantity: "1 Pack",
    price: 40, oldPrice: 50, rating: "4.8",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500&auto=format&fit=crop&q=85"
  },
  {
    id: 112, name: "Orange Juice", quantity: "1 L",
    price: 110, oldPrice: 130, rating: "4.8",
    image: "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=500&auto=format&fit=crop&q=85"
  }
];

function Home() {
  const [cart, setCart] = useState(() => readCart());
  const [wishlist, setWishlist] = useState([]);
  const [showWishlist, setShowWishlist] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [cartMessage, setCartMessage] = useState("");

  const visibleProducts = showWishlist
    ? products.filter((product) => wishlist.includes(product.id))
    : products;

  const addToCart = (product) => {
    setCart(addCartItem(product));
    setCartMessage(`${product.name} added to your cart.`);
  };

  const toggleWishlist = (id) => {
    setWishlist((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  return (
    <div className="store">

      <div className="top-strip">
        <span>Fresh groceries, fresh savings – every day!</span>
        <span>Free delivery on orders above ₹499</span>
      </div>

      {/* NAVBAR */}
      <header className="navbar">
        <Link to="/" className="brand">
          <ShoppingBasket size={36} />
          <div>
            <h2>FRESH MART</h2>
            <small>GROCERY & MORE</small>
          </div>
        </Link>

        <nav className="nav-menu">
          <Link className="active" to="/">HOME</Link>
          <Link to="/shop">SHOP</Link>
          <Link to="/categories">CATEGORIES</Link>
          <Link to="/offers">OFFERS</Link>
        </nav>

        {/* NAVBAR ICONS */}
        <div className="nav-icons">
          <button aria-label="Search">
            <Search size={22} />
          </button>

          {/* LOGIN ICON - CLICK TO OPEN LOGIN PAGE */}
          <Link to="/login" className="nav-account" aria-label="Login" title="Login">
            <UserRound size={22} />
          </Link>

          <button
            className={`nav-wishlist ${showWishlist ? "active" : ""}`}
            aria-label={`Wishlist, ${wishlist.length} saved items`}
            aria-pressed={showWishlist}
            title={showWishlist ? "Show all products" : "Show wishlist"}
            onClick={() => {
              setShowWishlist((show) => !show);
              document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            <Heart size={22} fill={wishlist.length ? "currentColor" : "none"} />
            {wishlist.length > 0 && <span className="wishlist-count">{wishlist.length}</span>}
          </button>

          <button
            className="cart-icon"
            aria-label={`Shopping cart, ${cart.length} items`}
            aria-expanded={showCart}
            onClick={() => setShowCart((open) => !open)}
          >
            <ShoppingCart size={22} />
            <span>{cart.length}</span>
          </button>
          {showCart && (
            <div className="cart-popover" role="region" aria-label="Shopping cart contents">
              <div className="cart-popover-heading">
                <strong>Your cart</strong>
                <span>{cart.length} {cart.length === 1 ? "item" : "items"}</span>
              </div>
              {cart.length === 0 ? (
                <p className="cart-empty">Your cart is empty. Add something fresh to get started.</p>
              ) : (
                <>
                  <ul>
                    {[...new Set(cart.map((item) => item.id))].map((id) => {
                      const product = cart.find((item) => item.id === id);
                      const quantity = cart.filter((item) => item.id === id).length;
                      return <li key={id}><span>{product.name} <small>× {quantity}</small></span><strong>₹{product.price * quantity}</strong></li>;
                    })}
                  </ul>
                  <div className="cart-total"><span>Subtotal</span><strong>₹{cart.reduce((total, item) => total + item.price, 0)}</strong></div>
                </>
              )}
              {cart.length > 0 && <Link to="/checkout" className="cart-checkout">Proceed to checkout</Link>}
            </div>
          )}
        </div>
      </header>

      {/* HERO BANNER */}
      <section className="hero-banner">
        <div className="hero-text">
          <span className="hero-small">WELCOME TO FRESH MART</span>
          <h1>
            Fresh Groceries,<br />
            <span>Delivered</span> to You
          </h1>
          <p>
            Wide range of fresh products, everyday
            essentials and more – fast delivery
            right to your doorstep.
          </p>
          <Link to="/shop" className="primary-btn">SHOP NOW</Link>
        </div>

        <div className="hero-visual">
          <img
            src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&auto=format&fit=crop&q=90"
            alt="Fresh vegetables and grocery shopping"
          />
          <div className="guarantee">
            <Leaf size={23} />
            <strong>100%</strong>
            <span>FRESH<br />GUARANTEE</span>
          </div>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="benefits">
        {[
          { title: "Same Day Delivery", subtitle: "Fast & reliable", service: "delivery", Icon: Truck },
          { title: "Fresh Guarantee", subtitle: "Farm fresh products", service: "freshness", Icon: Leaf },
          { title: "Secure Payments", subtitle: "Safe & encrypted", service: "payments", Icon: ShieldCheck },
          { title: "Easy Returns", subtitle: "Hassle free", service: "returns", Icon: RefreshCw },
        ].map(({ title, subtitle, service, Icon }) => (
          <Link
            className="benefit"
            key={title}
            to={`/services/${service}`}
          >
            <Icon aria-hidden="true" />
            <span className="benefit-copy">
              <strong>{title}</strong>
              <span>{subtitle}</span>
            </span>
          </Link>
        ))}
      </section>

      {/* CATEGORIES */}
      <section className="section" id="categories">
        <div className="section-title">
          <div>
            <h2>SHOP BY CATEGORY</h2>
            <p>Explore our grocery collection</p>
          </div>
          <a href="#products">VIEW ALL →</a>
        </div>

        <div className="category-grid">
          {categories.map((item) => (
            <Link to={`/shop?category=${encodeURIComponent(item.shopCategory)}`} className="category-card" key={item.name}>
              <div className="category-photo">
                <img src={item.image} alt={item.name} loading="lazy" />
              </div>
              <h3>{item.name}</h3>
            </Link>
          ))}
        </div>
      </section>

      {/* BEST SELLERS */}
      <section className="section" id="products">
        <div className="section-title">
          <div>
            <h2>{showWishlist ? "YOUR WISHLIST" : "BEST SELLERS"}</h2>
            <p>{showWishlist ? "Products you have saved for later" : "Our customers' favourite products"}</p>
          </div>
          {showWishlist
            ? <button className="wishlist-view-all" onClick={() => setShowWishlist(false)}>VIEW ALL →</button>
            : <a href="#products">VIEW ALL →</a>}
        </div>

        <div className="products-grid">
          {visibleProducts.map((product) => (
            <article className="product-card" key={product.id}>
              <div className="product-photo">
                <img src={product.image} alt={product.name} loading="lazy" />

                {product.tag && (
                  <span className="best-tag">{product.tag}</span>
                )}

                <button
                  className={`wishlist ${wishlist.includes(product.id) ? "selected" : ""}`}
                  onClick={() => toggleWishlist(product.id)}
                  aria-label="Toggle wishlist"
                >
                  <Heart size={17} fill={wishlist.includes(product.id) ? "currentColor" : "none"} />
                </button>
              </div>

              <div className="product-details">
                <h3>{product.name}</h3>
                <p className="quantity">{product.quantity}</p>

                <div className="price-line">
                  <strong>₹{product.price}</strong>
                  <del>₹{product.oldPrice}</del>
                </div>

                <div className="rating-line">
                  <span className="stars">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} />
                    ))}
                  </span>
                  <strong>{product.rating}</strong>
                </div>

                <button
                  className="add-cart"
                  onClick={() => addToCart(product)}
                  aria-label={`Add ${product.name} to cart`}
                >
                  <Plus size={15} /> ADD TO CART
                </button>
              </div>
            </article>
          ))}
        </div>
        {cartMessage && <p className="cart-feedback" role="status">{cartMessage}</p>}
        {showWishlist && wishlist.length === 0 && (
          <p className="wishlist-empty">Your wishlist is empty. Tap a heart on any product to save it here.</p>
        )}
      </section>

      {/* OFFERS */}
      <section className="offer-banner" id="offers">
        <div>
          <span>FRESH DEALS EVERY DAY</span>
          <h2>Good Food. Great Prices.</h2>
          <p>Enjoy exciting offers on your everyday essentials.</p>
          <Link to="/shop" className="primary-btn">SHOP NOW</Link>
        </div>
        <img
          src="https://images.unsplash.com/photo-1540420773420-3366772f4999?w=700&auto=format&fit=crop&q=85"
          alt="Fresh vegetables"
        />
      </section>

      {/* FOOTER */}
      <footer id="footer">
        <div className="footer-brand">
          <ShoppingBasket size={30} />
          <div>
            <h2>FRESH MART</h2>
            <p>GROCERY & MORE</p>
          </div>
        </div>
        <p>Fresh groceries and everyday essentials delivered to your door.</p>
        <div className="footer-bottom">
          © 2026 Fresh Mart. All rights reserved.
        </div>
      </footer>

    </div>
  );
}

export default Home;
