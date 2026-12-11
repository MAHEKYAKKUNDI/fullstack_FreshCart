import { Heart, Plus, Minus, Star, Clock3 } from "lucide-react";
import { Link } from "react-router-dom";
import { useStore } from "../StoreContext.jsx";
import { useCartAddAction } from "../hooks/useCartAddAction.js";

export function ProductCard({ product, compact = false }) {
  const { cart, user, setQuantity, wishlist, toggleWishlist } = useStore();
  const requestAddToCart = useCartAddAction();
  const cartLine = user ? cart.find((line) => line.id === product.id) : null;
  const discount = product.oldPrice > product.price ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;

  return (
    <article className={`product-card ${compact ? "product-card-compact" : ""}`}>
      <Link className="product-card-image" to={`/product/${product.id}`}>
        <img src={product.image} alt={product.name} loading="lazy" />
        {product.tag && <span className="product-tag">{product.tag}</span>}
        {discount > 0 && <span className="product-discount">{discount}% OFF</span>}
      </Link>
      <button className={`product-wishlist ${wishlist.includes(product.id) ? "saved" : ""}`} aria-label={wishlist.includes(product.id) ? `Remove ${product.name} from saved items` : `Save ${product.name}`} aria-pressed={wishlist.includes(product.id)} onClick={() => toggleWishlist(product.id)}>
        <Heart size={17} fill={wishlist.includes(product.id) ? "currentColor" : "none"} />
      </button>
      <div className="product-card-body">
        <div className="product-meta"><span><Clock3 size={11} /> 10 MINS</span><span className="product-rating"><Star size={12} fill="currentColor" /> {product.rating}</span></div>
        <Link to={`/product/${product.id}`} className="product-name">{product.name}</Link>
        <span className="product-quantity">{product.quantity}</span>
        <div className="product-buy-row">
          <span className="product-price"><strong>₹{product.price}</strong>{product.oldPrice > product.price && <del>₹{product.oldPrice}</del>}</span>
          {cartLine ? (
            <span className="quantity-stepper" aria-label={`${cartLine.quantity} ${product.name} in cart`}>
              <button aria-label={`Remove one ${product.name}`} onClick={() => setQuantity(product.id, cartLine.quantity - 1)}><Minus size={14} /></button>
              <b>{cartLine.quantity}</b>
              <button aria-label={`Add one ${product.name}`} onClick={() => requestAddToCart(product)}><Plus size={14} /></button>
            </span>
          ) : <button className="add-product-button" onClick={() => requestAddToCart(product)}>ADD <Plus size={13} /></button>}
        </div>
      </div>
    </article>
  );
}

export function ProductShelf({ title, subtitle, products, linkTo, compact = false }) {
  if (!products.length) return null;
  return (
    <section className="product-shelf page-container">
      <div className="section-heading">
        <div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
        {linkTo && <Link to={linkTo}>View all <span>→</span></Link>}
      </div>
      <div className={`product-shelf-grid ${compact ? "product-shelf-compact" : ""}`}>
        {products.map((product) => <ProductCard key={product.id} product={product} compact={compact} />)}
      </div>
    </section>
  );
}
