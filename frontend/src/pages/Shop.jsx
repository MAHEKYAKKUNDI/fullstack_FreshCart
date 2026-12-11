
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search, ShoppingCart, Heart, Star, SlidersHorizontal } from "lucide-react";
import "./Shop.css";
import { addCartItem, readCart } from "../utils/cart.js";

const categories = ["All Products", "Fruits", "Vegetables", "Dairy", "Snacks", "Rice & Grains", "Bakery"];
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:5000";

function Shop() {
  const [searchParams] = useSearchParams();
  const requestedCategory = searchParams.get("category");
  const [selectedCategory, setSelectedCategory] = useState(() =>
    categories.includes(requestedCategory) ? requestedCategory : "All Products"
  );
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState("");
  const [cart, setCart] = useState(() => readCart());
  const [wishlist, setWishlist] = useState([]);
  const [showWishlist, setShowWishlist] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [cartMessage, setCartMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const loadProducts = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/products`, { signal: controller.signal });
        const responseText = await response.text();
        const result = responseText ? JSON.parse(responseText) : [];
        if (!response.ok) throw new Error(result.message || `Product service returned HTTP ${response.status}.`);
        if (!Array.isArray(result)) throw new Error("Product service returned an invalid catalog.");
        setProducts(result);
      } catch (error) {
        if (error.name !== "AbortError") {
          setProductsError(error instanceof TypeError
            ? `Can't reach the product database at ${API_BASE_URL}. Make sure the backend is running.`
            : error.message);
        }
      } finally {
        if (!controller.signal.aborted) setIsLoadingProducts(false);
      }
    };

    loadProducts();
    return () => controller.abort();
  }, []);

  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      selectedCategory === "All Products" ||
      product.category === selectedCategory;

    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesCategory && matchesSearch && (!showWishlist || wishlist.includes(product.id));
  });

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
    <div className="shop-page">
      <div className="shop-top-strip">
        Fresh groceries, fresh savings – every day!
        <span>Free delivery on orders above ₹499</span>
      </div>

      <header className="shop-navbar">
        <Link to="/" className="shop-brand">
          <span className="shop-brand-icon">🛒</span>
          <div>
            <h2>FRESH MART</h2>
            <small>GROCERY & MORE</small>
          </div>
        </Link>

        <nav>
          <Link to="/">HOME</Link>
          <Link className="shop-active" to="/shop">SHOP</Link>
          <Link to="/categories">CATEGORIES</Link>
          <Link to="/offers">OFFERS</Link>
        </nav>

        <div className="shop-nav-icons">
          <button
            className={`shop-nav-icon ${showWishlist ? "active" : ""}`}
            aria-label={`Wishlist, ${wishlist.length} saved items`}
            aria-pressed={showWishlist}
            onClick={() => setShowWishlist((show) => !show)}
          >
            <Heart size={20} fill={wishlist.length ? "currentColor" : "none"} />
            <span>{wishlist.length}</span>
          </button>
          <button
            className="shop-nav-icon"
            aria-label={`Shopping cart, ${cart.length} items`}
            aria-expanded={showCart}
            onClick={() => setShowCart((open) => !open)}
          >
            <ShoppingCart size={20} />
            <span>{cart.length}</span>
          </button>
          {showCart && (
            <div className="shop-cart-popover" role="region" aria-label="Shopping cart contents">
              <strong>Your cart · {cart.length} {cart.length === 1 ? "item" : "items"}</strong>
              {cart.length === 0 ? (
                <p>Your cart is empty. Add a product to get started.</p>
              ) : (
                <>
                  <ul>
                    {[...new Set(cart.map((item) => item.id))].map((id) => {
                      const product = cart.find((item) => item.id === id);
                      const quantity = cart.filter((item) => item.id === id).length;
                      return <li key={id}><span>{product.name} × {quantity}</span><b>₹{product.price * quantity}</b></li>;
                    })}
                  </ul>
                  <p className="shop-cart-total"><span>Subtotal</span><b>₹{cart.reduce((total, item) => total + item.price, 0)}</b></p>
                </>
              )}
              {cart.length > 0 && <Link to="/checkout" className="shop-cart-checkout">Proceed to checkout</Link>}
            </div>
          )}
        </div>
      </header>

      <section className="shop-heading">
        <p>FRESH MART / SHOP</p>
        <h1>{showWishlist ? "Your Wishlist" : "Shop All Products"}</h1>
        <span>Fresh groceries and everyday essentials at great prices.</span>
      </section>

      <main className="shop-content">
        <aside className="shop-sidebar">
          <h3><SlidersHorizontal size={18} /> Categories</h3>

          {categories.map((category) => (
            <button
              key={category}
              className={selectedCategory === category ? "category-selected" : ""}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </aside>

        <section className="shop-products-area">
          <div className="shop-toolbar">
            <div>
              <h2>{showWishlist ? "Saved products" : selectedCategory}</h2>
              <p>{filteredProducts.length} products found</p>
            </div>

            <div className="shop-search">
              <Search size={19} />
              <input
                type="text"
                placeholder="Search groceries..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </div>

          {isLoadingProducts ? (
            <div className="shop-empty"><h3>Loading products…</h3><p>Getting the latest catalog from the database.</p></div>
          ) : productsError ? (
            <div className="shop-empty"><h3>Products are unavailable</h3><p>{productsError}</p></div>
          ) : filteredProducts.length > 0 ? (
            <div className="shop-product-grid">
              {filteredProducts.map((product) => (
                <article className="shop-product-card" key={product.id}>
                  <div className="shop-product-image">
                    <img src={product.image} alt={product.name} loading="lazy" />
                    <button
                      className={`shop-wishlist ${wishlist.includes(product.id) ? "wish-active" : ""}`}
                      onClick={() => toggleWishlist(product.id)}
                      aria-label={wishlist.includes(product.id) ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
                      aria-pressed={wishlist.includes(product.id)}
                    >
                      <Heart size={18} fill={wishlist.includes(product.id) ? "currentColor" : "none"} />
                    </button>
                  </div>

                  <div className="shop-product-info">
                    <span className="shop-product-category">{product.category}</span>
                    <h3>{product.name}</h3>
                    <p>{product.quantity}</p>

                    <div className="shop-rating">
                      <Star size={15} fill="#e8ad35" color="#e8ad35" />
                      {product.rating}
                    </div>

                    <div className="shop-price">
                      <strong>₹{product.price}</strong>
                      <del>₹{product.oldPrice}</del>
                    </div>

                    <button
                      className="shop-add-button"
                      onClick={() => addToCart(product)}
                      aria-label={`Add ${product.name} to cart`}
                    >
                      + ADD TO CART
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="shop-empty">
              <h3>No products found</h3>
              <p>Try another product name or category.</p>
            </div>
          )}
          {cartMessage && <p className="shop-cart-feedback" role="status">{cartMessage}</p>}
        </section>
      </main>

      <footer className="shop-footer">
        <h2>FRESH MART</h2>
        <p>Fresh groceries and everyday essentials delivered to your door.</p>
        <span>© 2026 Fresh Mart. All rights reserved.</span>
      </footer>
    </div>
  );
}

export default Shop;

