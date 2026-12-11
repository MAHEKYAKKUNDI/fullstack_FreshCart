import { useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowRight, ArrowLeft, BadgePercent, ChevronRight, CircleCheck, Clock3, Minus, Plus, RotateCcw, Search, ShieldCheck, ShoppingBag, Sparkles, Trash2, Truck } from "lucide-react";
import { useStore } from "../StoreContext.jsx";
import { ProductCard, ProductShelf } from "../components/ProductCard.jsx";
import { categories as baseCategories } from "../data/catalog.js";
import { useCartAddAction } from "../hooks/useCartAddAction.js";

function CategoryGrid({ items }) {
  return <div className="category-grid">{items.map((category) => (
    <Link to={`/category/${category.slug}`} className="category-tile" key={category.slug}>
      <span className="category-tile-image"><img src={category.image} alt={category.name} loading="lazy" /></span>
      <strong>{category.name}</strong><small>{category.note}</small>
    </Link>
  ))}</div>;
}

export function HomePage() {
  const { products, categories } = useStore();
  const freshVegetables = products.filter((product) => product.category === "Vegetables").slice(0, 3);
  const freshFruits = products.filter((product) => product.category === "Fresh Fruits").slice(0, 2);
  const fresh = [freshVegetables[0], freshFruits[0], freshVegetables[1], freshFruits[1], freshVegetables[2]].filter(Boolean);
  const breakfast = products.filter((product) => product.category === "Dairy & Breakfast").slice(0, 3);
  const bakery = products.filter((product) => product.category === "Bakery & Biscuits").slice(0, 2);
  const daily = [breakfast[0], bakery[0], breakfast[1], bakery[1], breakfast[2]].filter(Boolean);
  const snacks = products.filter((product) => product.category === "Munchies & Snacks").slice(0, 5);
  const drinksAndDesserts = products.filter((product) => ["Cold Drinks & Juices", "Ice Creams"].includes(product.category));
  const pantry = products.filter((product) => product.category === "Atta, Rice & Dal");
  const careAndHome = products.filter((product) => ["Personal Care", "Household Essentials"].includes(product.category));

  return (
    <main className="home-page">
      <section className="hero-wrap page-container">
        <div className="hero-copy">
          <span className="hero-kicker"><Sparkles size={14} /> YOUR NEIGHBORHOOD, DELIVERED</span>
          <h1>Good food.<br /><span>On your doorstep.</span></h1>
          <p>Your daily groceries, handpicked and home in a jiffy. Shop the good stuff from your neighborhood favorites.</p>
          <Link className="button button-dark" to="/shop">Start shopping <ArrowRight size={17} /></Link>
          <div className="hero-proof"><span><CircleCheck size={15} /> Fresh picks, every day</span><span><Clock3 size={15} /> At your door in 10–20 min</span></div>
        </div>
        <div className="hero-art">
          <div className="hero-image-main"><img src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&auto=format&fit=crop&q=90" alt="A basket of fresh vegetables" /></div>
          <div className="hero-floating-note"><span>Picked with care</span><strong>Freshness you can see</strong><div className="mini-produce"><img src="https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=120&auto=format&fit=crop&q=80" alt="Apple" /><img src="https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=120&auto=format&fit=crop&q=80" alt="Banana" /><img src="https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=120&auto=format&fit=crop&q=80" alt="Tomato" /></div></div>
          <span className="hero-sticker">GOOD<br />THINGS<br />GROW HERE</span>
        </div>
      </section>

      <section className="benefit-row page-container">
        <Link to="/help/delivery"><span className="benefit-icon yellow"><Clock3 /></span><strong>Same-day delivery</strong><small>See delivery details</small></Link>
        <Link to="/help/freshness"><span className="benefit-icon green"><LeafIcon /></span><strong>Freshness promise</strong><small>How we handle fresh picks</small></Link>
        <Link to="/help/payments"><span className="benefit-icon peach"><ShieldCheck /></span><strong>Secure payment options</strong><small>COD and demo checkout</small></Link>
        <Link to="/help/returns"><span className="benefit-icon blue"><RotateCcw /></span><strong>Easy returns</strong><small>Get help with an order</small></Link>
      </section>

      <section className="page-container section-block">
        <div className="section-heading"><div><span className="section-eyebrow">THE GOOD STUFF, ALL HERE</span><h2>Shop by category</h2><p>Your everyday favorites, all in one place.</p></div><Link to="/categories">All categories <ArrowRight size={15} /></Link></div>
        <CategoryGrid items={categories.length ? categories : baseCategories} />
      </section>

      <section className="promo-grid page-container">
        <Link to="/category/fresh-fruits" className="promo-card promo-fruit"><span>FRESH TODAY</span><strong>A little sunshine<br />in every bite.</strong><small>Shop fresh fruits <ArrowRight size={14} /></small><img src="https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=650&auto=format&fit=crop&q=85" alt="Colorful fresh fruits" /></Link>
        <Link to="/category/snacks" className="promo-card promo-snack"><span>SNACK HAPPY</span><strong>Your 4 pm<br />called.</strong><small>Find your munchies <ArrowRight size={14} /></small><img src="https://images.unsplash.com/photo-1621939514649-280e2aa9f1a2?w=650&auto=format&fit=crop&q=85" alt="Snacks for tea time" /></Link>
        <Link to="/offers" className="promo-card promo-deal"><span>THE GOOD PRICE CLUB</span><strong>Little treats.<br />Lovely prices.</strong><small>See what's on offer <ArrowRight size={14} /></small><img src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=650&auto=format&fit=crop&q=85" alt="Fresh market produce" /></Link>
      </section>

      <ProductShelf title="The neighborhood loves" subtitle="A few top picks making the rounds" products={products.filter((product) => product.rating >= 4.7).slice(0, 5)} linkTo="/shop" />
      <section className="fresh-banner page-container"><div><span>THE FRESHCART DAILY</span><h2>A happier fridge<br />starts right here.</h2><p>Fresh fruits, crisp greens and everyday staples. The good stuff, without the grocery run.</p><Link className="button button-dark" to="/shop">Fill your basket <ArrowRight size={16} /></Link></div><img src="https://images.unsplash.com/photo-1540420773420-3366772f4999?w=800&auto=format&fit=crop&q=90" alt="Fresh green vegetables" /></section>
      <ProductShelf title="Fresh for the week" subtitle="Fruit and veg that bring the color" products={fresh} linkTo="/category/vegetables" />
      <ProductShelf title="Easy mornings, sorted" subtitle="Breakfast favorites and bakery treats" products={daily} linkTo="/category/dairy-breakfast" />
      <ProductShelf title="Snack o'clock, any time" subtitle="A little something for the pantry" products={snacks} linkTo="/category/snacks" />
      <ProductShelf title="Cold sips and sweet treats" subtitle="Juices, refreshing drinks and ice cream" products={drinksAndDesserts} linkTo="/shop" />
      <ProductShelf title="Pantry staples" subtitle="Rice, atta and dals for everyday cooking" products={pantry} linkTo="/category/staples" />
      <ProductShelf title="Care for you and your home" subtitle="Personal care and household essentials" products={careAndHome} linkTo="/shop" />
      <section className="newsletter page-container"><div><span>THE FRESHCART NOTE</span><h2>Good things, once in a while.</h2><p>Seasonal picks and sweet little offers. No noise, promise.</p></div><form onSubmit={(event) => { event.preventDefault(); event.currentTarget.reset(); alert("Thanks for joining the FreshCart note!"); }}><input type="email" placeholder="Your email address" aria-label="Email address" required /><button type="submit">Sign me up <ArrowRight size={15} /></button></form></section>
    </main>
  );
}

function LeafIcon() { return <span className="leaf-symbol">✳</span>; }

export function CategoriesPage() {
  const { categories } = useStore();
  return <main className="page-container page-content"><div className="breadcrumb"><Link to="/">Home</Link><ChevronRight size={13} /> Categories</div><div className="page-title-row"><div><span className="section-eyebrow">A LITTLE BIT OF EVERYTHING</span><h1>Shop by category</h1><p>Find all the good things your home needs.</p></div><span className="muted-count">{categories.length} categories</span></div><CategoryGrid items={categories} /></main>;
}

const serviceDetails = {
  delivery: {
    eyebrow: "DELIVERY INFORMATION", title: "Same-day grocery delivery", icon: Truck,
    description: "FreshCart delivery is available in the areas shown in the location selector. The storefront estimate is 10–20 minutes; actual timing depends on your area, store hours, and order availability.",
    points: ["Choose your delivery area from the header before shopping.", "Your order status appears in My orders after checkout.", "A delivery fee is shown before you place the order; orders over ₹499 currently qualify for free delivery."],
    action: "Shop groceries", to: "/shop",
  },
  freshness: {
    eyebrow: "FRESHCART FRESHNESS PROMISE", title: "Fresh picks, handled with care", icon: CircleCheck,
    description: "We aim to send quality produce and pantry items that match the product listing. Check your basket when it arrives and contact support promptly if an item is damaged or missing.",
    points: ["Product pack sizes and photos are shown on each product card.", "Please include your order number and a short description when reporting an issue.", "Freshness reports are reviewed by the FreshCart support team."],
    action: "Browse fresh picks", to: "/category/fresh-fruits",
  },
  payments: {
    eyebrow: "PAYMENT INFORMATION", title: "Payment options", icon: ShieldCheck,
    description: "Checkout currently offers Cash on Delivery and Demo Online Payment. Demo payment records a simulated paid order only; it does not charge a card or move money. No card details are collected in this demo.",
    points: ["Choose Cash on Delivery to pay when your order arrives.", "Choose Demo Online Payment to preview the online checkout flow without a real charge.", "A live online payment gateway is not enabled in this project yet."],
    action: "Review your basket", to: "/cart",
  },
  returns: {
    eyebrow: "RETURNS & ORDER HELP", title: "Need help with an order?", icon: RotateCcw,
    description: "Fresh groceries can’t be returned through an automated return flow yet. If something is damaged, missing, or incorrect, contact support with your order number so the team can review it.",
    points: ["Orders can be cancelled from the order details page while their status is Placed or Confirmed.", "For delivered order issues, email support and include a photo when useful.", "Refunds for this demo are handled outside the website; online payments are simulated."],
    action: "View my orders", to: "/orders",
  },
};

export function ServicePage() {
  const { topic } = useParams();
  const service = serviceDetails[topic];
  if (!service) return <main className="page-container page-content empty-state"><h1>We couldn't find that help page.</h1><Link to="/" className="button button-dark">Back to FreshCart</Link></main>;
  const Icon = service.icon;
  return <main className="page-container page-content service-page"><div className="breadcrumb"><Link to="/">Home</Link><ChevronRight size={13} /> Help &amp; service</div><article className="service-card"><span className="service-icon"><Icon size={26} /></span><span className="section-eyebrow">{service.eyebrow}</span><h1>{service.title}</h1><p>{service.description}</p><ul>{service.points.map((point) => <li key={point}>{point}</li>)}</ul><div className="service-actions"><Link to={service.to} className="button button-green">{service.action} <ArrowRight size={16} /></Link><a className="button button-outline" href="mailto:hello@freshcart.example?subject=FreshCart%20order%20support">Contact support</a></div></article></main>;
}

export function BrowsePage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const categoryParam = searchParams.get("category");
  const { products, categories } = useStore();
  const category = slug ? categories.find((item) => item.slug === slug) : categories.find((item) => item.name === categoryParam);
  const [sort, setSort] = useState("recommended");
  const categoryProducts = products.filter((product) => !category || product.category === category.name);
  const sortedProducts = [...categoryProducts].sort((a, b) => sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : sort === "rating" ? b.rating - a.rating : 0);
  return (
    <main className="page-container page-content">
      <div className="breadcrumb"><Link to="/">Home</Link><ChevronRight size={13} /><Link to="/categories">Categories</Link>{category && <><ChevronRight size={13} /> {category.name}</>}</div>
      <div className="browse-heading">{category && <img src={category.image} alt="" />}<div><span className="section-eyebrow">FRESHCART MARKET</span><h1>{category?.name || "Shop all groceries"}</h1><p>{category?.note || "The everyday good stuff, ready when you are."}</p></div><label className="sort-select">Sort by <select value={sort} onChange={(event) => setSort(event.target.value)}><option value="recommended">Recommended</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="rating">Top rated</option></select></label></div>
      <div className="browse-layout"><aside className="browse-sidebar"><strong>Categories</strong><Link className={!category ? "selected" : ""} to="/shop">All groceries <span>{products.length}</span></Link>{categories.map((item) => <Link className={category?.slug === item.slug ? "selected" : ""} key={item.slug} to={`/category/${item.slug}`}>{item.name}<span>{products.filter((product) => product.category === item.name).length}</span></Link>)}</aside>
        {sortedProducts.length ? <div className="browse-grid">{sortedProducts.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <div className="empty-state"><Search size={30} /><h2>No products in this category yet</h2><p>Try another category or browse all groceries.</p><Link className="button button-dark" to="/shop">Shop all</Link></div>}
      </div>
    </main>
  );
}

export function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") || "";
  const { products } = useStore();
  const results = products.filter((product) => product.name.toLowerCase().includes(query.toLowerCase()) || product.category.toLowerCase().includes(query.toLowerCase()));
  return <main className="page-container page-content"><div className="breadcrumb"><Link to="/">Home</Link><ChevronRight size={13} /> Search</div><div className="page-title-row"><div><span className="section-eyebrow">FIND YOUR FAVORITES</span><h1>Results for “{query}”</h1><p>{results.length} {results.length === 1 ? "product" : "products"} found</p></div></div>{results.length ? <div className="browse-grid search-grid">{results.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <div className="empty-state"><Search size={30} /><h2>No matches just yet</h2><p>Try a shorter search or explore our categories.</p><Link to="/categories" className="button button-dark">Browse categories</Link></div>}</main>;
}

export function OffersPage() {
  const { products } = useStore();
  const deals = [...products].filter((product) => product.oldPrice > product.price).sort((a, b) => (b.oldPrice - b.price) / b.oldPrice - (a.oldPrice - a.price) / a.oldPrice);
  return <main className="page-container page-content offers-page"><section className="offers-hero-fresh"><div><span className="section-eyebrow">A LITTLE EXTRA GOOD</span><h1>Good deals.<br />Good days.</h1><p>Lovely prices on the neighborhood's everyday favorites.</p><a href="#offers-grid" className="button button-dark">See today's offers <ArrowRight size={15} /></a></div><img src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=900&auto=format&fit=crop&q=88" alt="Fresh grocery picks" /></section><div id="offers-grid" className="section-heading"><div><span className="section-eyebrow">THE GOOD PRICE CLUB</span><h2>Offers picked for you</h2><p>From fresh produce to pantry staples, a little saving goes a long way.</p></div><span className="muted-count">{deals.length} deals</span></div><div className="browse-grid">{deals.map((product) => <ProductCard key={product.id} product={product} />)}</div></main>;
}

export function WishlistPage() {
  const { products, wishlist } = useStore();
  const saved = products.filter((product) => wishlist.includes(product.id));
  return <main className="page-container page-content"><div className="page-title-row"><div><span className="section-eyebrow">LITTLE LOVES</span><h1>Your saved items</h1><p>Keep your favorites close for the next grocery run.</p></div></div>{saved.length ? <div className="browse-grid">{saved.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <div className="empty-state"><HeartIcon /><h2>No saved favorites yet</h2><p>Tap the heart on a product to keep it here.</p><Link to="/shop" className="button button-dark">Find favorites</Link></div>}</main>;
}

function HeartIcon() { return <span className="empty-heart">♡</span>; }

export function ProductPage() {
  const { id } = useParams();
  const { products, categories, cart, user, setQuantity } = useStore();
  const requestAddToCart = useCartAddAction();
  const product = products.find((item) => item.id === id);
  const line = user ? cart.find((item) => item.id === id) : null;
  if (!product) return <main className="page-container page-content empty-state"><h1>Product not found</h1><Link to="/shop" className="button button-dark">Back to shop</Link></main>;
  const related = products.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 5);
  const categorySlug = categories.find((item) => item.name === product.category)?.slug;
  return <main className="page-container page-content"><div className="breadcrumb"><Link to="/">Home</Link><ChevronRight size={13} /><Link to="/shop">Shop</Link><ChevronRight size={13} />{product.name}</div><div className="product-detail"><div className="product-detail-image"><img src={product.image} alt={product.name} />{product.tag && <span className="product-tag">{product.tag}</span>}</div><div className="product-detail-copy"><span className="section-eyebrow">{product.category.toUpperCase()}</span><h1>{product.name}</h1><span className="detail-rating">★ {product.rating} <small>FreshCart customer rating</small></span><p className="detail-quantity">Pack size: <strong>{product.quantity}</strong></p><p className="detail-description">Carefully picked for your everyday table. Fresh quality and a lovely price, delivered right to your door.</p><div className="detail-price"><strong>₹{product.price}</strong>{product.oldPrice > product.price && <><del>₹{product.oldPrice}</del><span>{Math.round((1 - product.price / product.oldPrice) * 100)}% OFF</span></>}</div><div className="detail-actions">{line ? <span className="quantity-stepper detail-stepper"><button onClick={() => setQuantity(id, line.quantity - 1)} aria-label="Decrease quantity"><Minus size={16} /></button><b>{line.quantity}</b><button onClick={() => requestAddToCart(product)} aria-label="Increase quantity"><Plus size={16} /></button></span> : <button className="button button-green" onClick={() => requestAddToCart(product)}>Add to cart <Plus size={16} /></button>}<Link to="/cart" className="button button-outline">View basket</Link></div><div className="detail-delivery"><Truck size={18} /><span><strong>Delivery in 10–20 minutes</strong><small>Fresh picks to {"your neighborhood"}</small></span></div></div></div><ProductShelf title="More from this aisle" products={related} linkTo={categorySlug ? `/category/${categorySlug}` : `/shop?category=${encodeURIComponent(product.category)}`} /></main>;
}

export function CartPage() {
  const { cartLines, setQuantity, removeFromCart, subtotal, deliveryFee, discount, total, couponCode, setCouponCode, appliedCoupon, couponRules } = useStore();
  const [couponInput, setCouponInput] = useState("");
  const [couponMessage, setCouponMessage] = useState("");
  const matchingCoupon = couponRules.find((coupon) => coupon.code === couponCode.toUpperCase());
  const applyCoupon = (event) => {
    event.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponMessage("Enter a coupon code first.");
      return;
    }
    const coupon = couponRules.find((item) => item.code === code);
    if (!coupon) {
      setCouponCode("");
      setCouponMessage("That coupon code is not available.");
      return;
    }
    setCouponCode(code);
    setCouponMessage("");
  };
  return <main className="page-container page-content"><div className="breadcrumb"><Link to="/">Home</Link><ChevronRight size={13} /> Your cart</div><div className="page-title-row"><div><span className="section-eyebrow">ONE LAST LOOK</span><h1>Your basket</h1><p>{cartLines.reduce((sum, item) => sum + item.quantityInCart, 0)} items from your neighborhood store</p></div><Link to="/shop" className="text-link">Keep shopping <ArrowRight size={15} /></Link></div>
    {!cartLines.length ? <div className="empty-state cart-empty-state"><ShoppingBag size={42} /><h2>Your basket's taking a little break.</h2><p>Add a few favorites and we'll bring them right over.</p><Link to="/shop" className="button button-dark">Explore groceries</Link></div> : <div className="cart-layout"><section className="cart-items-panel">{cartLines.map((item) => <article className="cart-line" key={item.id}><Link to={`/product/${item.id}`} className="cart-line-image"><img src={item.image} alt={item.name} /></Link><div className="cart-line-info"><Link to={`/product/${item.id}`}>{item.name}</Link><small>{item.quantity}</small><button className="remove-item" onClick={() => removeFromCart(item.id)}><Trash2 size={13} /> Remove</button></div><div className="cart-line-end"><strong>₹{item.price * item.quantityInCart}</strong><span className="quantity-stepper"><button onClick={() => setQuantity(item.id, item.quantityInCart - 1)} aria-label="Decrease quantity"><Minus size={14} /></button><b>{item.quantityInCart}</b><button onClick={() => setQuantity(item.id, item.quantityInCart + 1)} aria-label="Increase quantity"><Plus size={14} /></button></span></div></article>)}<Link to="/shop" className="cart-continue"><ArrowLeft size={15} /> Add more good stuff</Link></section>
      <aside className="price-panel"><h2>Bill details</h2><div className="bill-row"><span>Item total</span><span>₹{subtotal}</span></div><div className="bill-row"><span>Delivery</span><span>{deliveryFee ? `₹${deliveryFee}` : <b className="free-label">FREE</b>}</span></div>{discount > 0 && <div className="bill-row savings-row"><span>Coupon savings</span><span>−₹{discount}</span></div>}<div className="coupon-box"><form onSubmit={applyCoupon}><input value={couponInput} onChange={(event) => setCouponInput(event.target.value)} placeholder="Try FRESH10" aria-label="Coupon code" /><button type="submit">Apply</button></form><small>{couponMessage || (appliedCoupon ? `${couponCode} applied — ${appliedCoupon.description}` : matchingCoupon ? `Add ₹${Math.max(0, matchingCoupon.min - subtotal)} more to use ${matchingCoupon.code}.` : "Use FRESH10 or QUICK50 on eligible baskets")}</small></div><div className="bill-total"><strong>To pay</strong><strong>₹{total}</strong></div><div className="delivery-free-meter"><Truck size={16} /><span>{subtotal >= 499 ? "You've unlocked free delivery!" : `Add ₹${499 - subtotal} for free delivery`}</span></div><Link to="/checkout" className="button button-green checkout-link">Continue to checkout <ArrowRight size={17} /></Link><small className="secure-caption">Secure checkout · Demo payment options</small></aside></div>}
    <div className="coupon-help"><BadgePercent size={18} /><span>Good little savings: <b>FRESH10</b> for 10% off ₹299+ · <b>QUICK50</b> for ₹50 off ₹599+</span></div>
  </main>;
}

export function CheckoutPage() {
  const { cartLines, subtotal, deliveryFee, discount, total, user, placeOrder } = useStore();
  const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery");
  const [address, setAddress] = useState({ name: user?.name || "", email: user?.email || "", phone: "", line: "", pin: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const update = (event) => setAddress((current) => ({ ...current, [event.target.name]: event.target.value }));
  const chooseAddress = (event) => {
    const selected = user?.addresses?.find((item) => item.id === event.target.value);
    if (selected) setAddress((current) => ({ ...current, name: user.name, email: user.email, line: selected.line, pin: selected.pin }));
  };
  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (!cartLines.length) return setError("Your basket is empty.");
    if (!/^\d{6}$/.test(address.pin)) return setError("Please enter a valid 6-digit PIN code.");
    setIsSubmitting(true);
    try {
      const order = await placeOrder({ address: { ...address }, paymentMethod });
      navigate(`/order-confirmation/${order.id}`);
    } catch (submitError) {
      setError(submitError.message || "We couldn't place your order. Please try again.");
      setIsSubmitting(false);
    }
  };
  return <main className="page-container page-content checkout-page-content"><div className="breadcrumb"><Link to="/cart">Your cart</Link><ChevronRight size={13} /> Checkout</div><div className="checkout-page-heading"><span className="section-eyebrow">JUST A FEW DETAILS</span><h1>Let's get it to you.</h1><p>Tell us where to drop off your good stuff.</p></div>{!cartLines.length ? <div className="empty-state"><h2>Your basket is empty</h2><Link to="/shop" className="button button-dark">Shop groceries</Link></div> : <div className="checkout-layout"><form className="checkout-form-panel" onSubmit={submit}><section className="checkout-section"><h2><span>1</span> Delivery details</h2><div className="checkout-fields">{user?.addresses?.length > 0 && <label className="field-full">Use a saved address<select defaultValue="" onChange={chooseAddress}><option value="">Choose an address</option>{user.addresses.map((item) => <option key={item.id} value={item.id}>{item.label}: {item.line}, {item.pin}</option>)}</select></label>}<label>Full name<input name="name" value={address.name} onChange={update} autoComplete="name" required /></label><label>Email address<input name="email" type="email" value={address.email} onChange={update} autoComplete="email" required /></label><label>Phone number<input name="phone" type="tel" value={address.phone} onChange={update} autoComplete="tel" minLength={8} required /></label><label>PIN code<input name="pin" value={address.pin} onChange={update} autoComplete="postal-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required /></label><label className="field-full">Flat, house no., building<input name="line" value={address.line} onChange={update} autoComplete="street-address" required /></label></div></section><section className="checkout-section"><h2><span>2</span> Choose payment</h2><div className="payment-options"><label className={paymentMethod === "Cash on Delivery" ? "payment-option selected" : "payment-option"}><input type="radio" name="payment" checked={paymentMethod === "Cash on Delivery"} onChange={() => setPaymentMethod("Cash on Delivery")} /><span><strong>Cash on Delivery</strong><small>Pay when your groceries arrive.</small></span><b>COD</b></label><label className={paymentMethod === "Demo Online Payment" ? "payment-option selected" : "payment-option"}><input type="radio" name="payment" checked={paymentMethod === "Demo Online Payment"} onChange={() => setPaymentMethod("Demo Online Payment")} /><span><strong>Demo online payment</strong><small>Simulated checkout for this demo. No real charge.</small></span><b>DEMO</b></label></div></section>{error && <p className="form-error" role="alert">{error}</p>}<button className="button button-green place-order-button" type="submit" disabled={isSubmitting}>Place order · ₹{total}</button><small className="demo-payment-note">Demo online payment records a simulated payment; it does not process money.</small></form><aside className="price-panel checkout-summary-panel"><h2>Your order</h2>{cartLines.map((item) => <div className="summary-item" key={item.id}><span>{item.name}<small>× {item.quantityInCart} · {item.quantity}</small></span><strong>₹{item.price * item.quantityInCart}</strong></div>)}<div className="bill-row"><span>Item total</span><span>₹{subtotal}</span></div><div className="bill-row"><span>Delivery</span><span>{deliveryFee ? `₹${deliveryFee}` : "FREE"}</span></div>{discount > 0 && <div className="bill-row savings-row"><span>Discount</span><span>−₹{discount}</span></div>}<div className="bill-total"><strong>To pay</strong><strong>₹{total}</strong></div><p className="checkout-address-note"><MapPinIcon /> Delivering to {address.pin || "your PIN code"}</p></aside></div>}</main>;
}

function MapPinIcon() { return <span aria-hidden="true">⌖</span>; }

export function ConfirmationPage() {
  const { id } = useParams();
  const { orders, backendStatus } = useStore();
  const order = orders.find((item) => item.id === id);
  if (!order) return <main className="page-container page-content empty-state"><h1>We couldn't find that order</h1><Link to="/orders" className="button button-dark">View my orders</Link></main>;
  return <main className="page-container page-content confirmation-page"><div className="confirmation-check"><CircleCheck size={44} /></div><span className="section-eyebrow">THANK YOU, {order.customer.toUpperCase()}</span><h1>Your basket is on its way.</h1><p>{order.isLocalDemo || backendStatus !== "connected" ? "Demo order saved in this browser because the backend is offline." : "We've got your order. Your neighborhood delivery is being lined up."}</p><div className="confirmation-card"><div><span>Order ID</span><strong>{order.id}</strong></div><div><span>Delivery to</span><strong>{order.address.line}, {order.address.pin}</strong></div><div><span>Payment</span><strong>{order.paymentStatus}</strong></div><div><span>Amount</span><strong>₹{order.total}</strong></div></div><div className="confirmation-actions"><Link to="/orders" className="button button-dark">Track your order</Link><Link to="/shop" className="button button-outline">Keep shopping</Link></div></main>;
}
