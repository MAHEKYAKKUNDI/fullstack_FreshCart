
import { useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingBasket, ShoppingCart, Tag, Clock, ArrowRight } from "lucide-react";
import { addCartItem, readCart } from "../utils/cart.js";
import "./Offers.css";

const offers = [
  {
    id: 1,
    name: "Fresh Red Apples",
    quantity: "1 Kg",
    price: 120,
    oldPrice: 150,
    discount: "20% OFF",
    image: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=500"
  },
  {
    id: 2,
    name: "Fresh Bananas",
    quantity: "1 Dozen",
    price: 50,
    oldPrice: 65,
    discount: "23% OFF",
    image: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=500"
  },
  {
    id: 3,
    name: "Fresh Strawberries",
    quantity: "250 g",
    price: 90,
    oldPrice: 120,
    discount: "25% OFF",
    image: "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=500"
  },
  {
    id: 4,
    name: "Fresh Milk",
    quantity: "1 L",
    price: 65,
    oldPrice: 75,
    discount: "13% OFF",
    image: "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=500"
  },
  {
    id: 5,
    name: "Basmati Rice",
    quantity: "1 Kg",
    price: 145,
    oldPrice: 175,
    discount: "17% OFF",
    image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500"
  },
  {
    id: 6,
    name: "Fresh Tomatoes",
    quantity: "1 Kg",
    price: 40,
    oldPrice: 55,
    discount: "27% OFF",
    image: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=500"
  },
  {
    id: 112,
    name: "Orange Juice",
    quantity: "1 L",
    price: 110,
    oldPrice: 130,
    discount: "15% OFF",
    image: "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=500"
  },
  {
    id: 8,
    name: "Fresh Broccoli",
    quantity: "500 g",
    price: 60,
    oldPrice: 80,
    discount: "25% OFF",
    image: "https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=500"
  }
];

const limitedOffers = offers.filter((product) => Number.parseInt(product.discount, 10) >= 25);

function Offers() {
  const [cart, setCart] = useState(() => readCart());

  const addToCart = (product) => {
    setCart(addCartItem(product));
  };

  return (
    <div className="offers-page">

      <div className="offers-top-strip">
        Fresh groceries, fresh savings – every day!
        <span>Free delivery on orders above ₹499</span>
      </div>

      <header className="offers-navbar">
        <a href="/" className="offers-brand">
          <ShoppingBasket size={36} />
          <div>
            <h2>FRESH MART</h2>
            <small>GROCERY & MORE</small>
          </div>
        </a>

        <nav>
          <a href="/">HOME</a>
          <a href="/shop">SHOP</a>
          <a href="/categories">CATEGORIES</a>
          <a className="offers-active" href="/offers">OFFERS</a>
        </nav>

        <Link to="/checkout" className="offers-cart" aria-label={`Go to checkout, ${cart.length} items in cart`}>
          <ShoppingCart size={21} />
          <span>{cart.length}</span>
        </Link>
      </header>

      <section className="offers-hero">
        <div className="offers-hero-content">
          <span className="offers-label">SPECIAL DEALS FOR YOU</span>
          <h1>Fresh Deals.<br /><span>Happy Savings!</span></h1>
          <p>
            Shop your favourite groceries at amazing prices.
            Save more on your everyday essentials.
          </p>
          <a href="#deal-products" className="offers-shop-btn">
            EXPLORE OFFERS <ArrowRight size={17} />
          </a>
        </div>

        <div className="offers-hero-image">
          <img
            src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=900"
            alt="Fresh groceries"
          />
        </div>
      </section>

      <section className="offers-benefits">
        <a href="#deal-products" aria-label="See products with great discounts">
          <Tag />
          <strong>Great Discounts</strong>
          <span>Save on daily essentials</span>
        </a>
        <Link to="/shop" aria-label="Browse fresh products">
          <ShoppingBasket />
          <strong>Fresh Products</strong>
          <span>Quality you can trust</span>
        </Link>
        <a href="#limited-deals" aria-label="See the highest-discount limited deals">
          <Clock />
          <strong>Limited Deals</strong>
          <span>Don't miss the savings</span>
        </a>
      </section>

      <section className="offers-deal-banner">
        <div>
          <span>FRESH MART SPECIAL</span>
          <h2>Big Savings on Everyday Groceries!</h2>
          <p>Discover special prices on selected products.</p>
          <a href="#deal-products">SHOP DEALS →</a>
        </div>
        <img
          src="https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600"
          alt="Fresh vegetables"
        />
      </section>

      <section className="offers-products offers-limited-products" id="limited-deals">
        <div className="offers-section-title">
          <div>
            <span>LIMITED-TIME PICKS</span>
            <h2>Biggest Savings Today</h2>
            <p>These selected products have discounts of 25% or more.</p>
          </div>
          <a href="#deal-products">SEE ALL DEALS →</a>
        </div>

        <div className="offers-product-grid">
          {limitedOffers.map((product) => (
            <article className="offers-product-card" key={product.id}>
              <div className="offers-product-image">
                <img src={product.image} alt={product.name} loading="lazy" />
                <span className="discount-badge">{product.discount}</span>
              </div>
              <div className="offers-product-info">
                <h3>{product.name}</h3>
                <p>{product.quantity}</p>
                <div className="offers-price"><strong>₹{product.price}</strong><del>₹{product.oldPrice}</del></div>
                <button onClick={() => addToCart(product)}>+ ADD TO CART</button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="offers-products" id="deal-products">
        <div className="offers-section-title">
          <div>
            <span>DON'T MISS OUT</span>
            <h2>Today's Best Deals</h2>
            <p>Enjoy amazing savings on your favourite products.</p>
          </div>
          <a href="/shop">VIEW ALL PRODUCTS →</a>
        </div>

        <div className="offers-product-grid">
          {offers.map((product) => (
            <article className="offers-product-card" key={product.id}>
              <div className="offers-product-image">
                <img src={product.image} alt={product.name} loading="lazy" />
                <span className="discount-badge">{product.discount}</span>
              </div>

              <div className="offers-product-info">
                <h3>{product.name}</h3>
                <p>{product.quantity}</p>

                <div className="offers-price">
                  <strong>₹{product.price}</strong>
                  <del>₹{product.oldPrice}</del>
                </div>

                <button onClick={() => addToCart(product)}>
                  + ADD TO CART
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <footer className="offers-footer">
        <h2>FRESH MART</h2>
        <p>Fresh groceries and everyday essentials delivered to your door.</p>
        <span>© 2026 Fresh Mart. All rights reserved.</span>
      </footer>

    </div>
  );
}

export default Offers;
