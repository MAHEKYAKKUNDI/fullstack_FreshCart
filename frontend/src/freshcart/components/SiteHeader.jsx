import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Clock3, MapPin, Search, ShoppingCart, UserRound, X, ChevronDown, Menu, Leaf } from "lucide-react";
import { useStore } from "../StoreContext.jsx";

export default function SiteHeader() {
  const { cartCount, user, location, setLocation, products } = useStore();
  const [search, setSearch] = useState("");
  const [focused, setFocused] = useState(false);
  const [showLocation, setShowLocation] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const navigate = useNavigate();
  const suggestions = useMemo(() => search.trim()
    ? products.filter((product) => product.name.toLowerCase().includes(search.toLowerCase())).slice(0, 5)
    : [], [products, search]);

  const submitSearch = (event) => {
    event.preventDefault();
    if (!search.trim()) return;
    setFocused(false);
    navigate(`/search?q=${encodeURIComponent(search.trim())}`);
  };

  return (
    <>
      <div className="delivery-ribbon">
        <div className="page-container ribbon-content">
          <span><Leaf size={14} /> FreshCart Daily <b>·</b> Good food, right on time</span>
          <span className="ribbon-right"><Clock3 size={14} /> Delivering in 10–20 minutes <b>·</b> Free delivery over ₹499</span>
        </div>
      </div>
      <header className="site-header">
        <div className="page-container header-main">
          <button className="icon-button mobile-menu-button" aria-label="Open menu" onClick={() => setShowMobileMenu((open) => !open)}>
            {showMobileMenu ? <X /> : <Menu />}
          </button>
          <Link to="/" className="freshcart-logo" aria-label="FreshCart home">
            <span className="logo-mark"><span></span><span></span><span></span></span>
            <span className="logo-word">Fresh<span>Cart</span><small>GROCERIES IN A JIFFY</small></span>
          </Link>

          <div className="delivery-location-wrap">
            <button className="location-trigger" onClick={() => setShowLocation((open) => !open)} aria-expanded={showLocation}>
              <MapPin size={18} />
              <span><small>Delivering to</small><strong>{location}</strong></span>
              <ChevronDown size={15} />
            </button>
            {showLocation && (
              <div className="location-popover">
                <strong>Choose your area</strong>
                <p>Set your delivery location for a quicker shop.</p>
                <div className="location-options">
                  {["Indiranagar, Bengaluru", "Koramangala, Bengaluru", "HSR Layout, Bengaluru"].map((area) => (
                    <button key={area} onClick={() => { setLocation(area); setShowLocation(false); }}>
                      <MapPin size={15} /> {area} {area === location && <span>Selected</span>}
                    </button>
                  ))}
                </div>
                <label className="location-pincode">Use PIN code<input inputMode="numeric" maxLength={6} placeholder="e.g. 560038" onKeyDown={(event) => {
                  if (event.key === "Enter" && event.currentTarget.value.length === 6) {
                    setLocation(`PIN ${event.currentTarget.value}`);
                    setShowLocation(false);
                  }
                }} /></label>
              </div>
            )}
          </div>

          <form className="header-search" role="search" onSubmit={submitSearch}>
            <Search size={19} />
            <input value={search} onChange={(event) => setSearch(event.target.value)} onFocus={() => setFocused(true)} onBlur={() => setTimeout(() => setFocused(false), 140)} placeholder="Search for atta, dal, apples..." aria-label="Search products" />
            {search && <button type="button" className="search-clear" onClick={() => setSearch("")} aria-label="Clear search"><X size={16} /></button>}
            {focused && search && (
              <div className="search-suggestions">
                {suggestions.length ? suggestions.map((product) => (
                  <Link key={product.id} to={`/product/${product.id}`} onMouseDown={(event) => event.preventDefault()}>
                    <img src={product.image} alt="" /><span>{product.name}<small>{product.category}</small></span><strong>₹{product.price}</strong>
                  </Link>
                )) : <button type="submit" className="search-all">Search all products for “{search}”</button>}
                <button type="submit" className="search-see-all">See all results <span>→</span></button>
              </div>
            )}
          </form>

          <Link to={user ? "/account" : "/login"} className="header-account">
            <UserRound size={19} /><span>{user ? user.name.split(" ")[0] : "Login"}</span>
          </Link>
          <Link to="/cart" className="header-cart" aria-label={`Cart, ${cartCount} items`}>
            <ShoppingCart size={21} /><span>Cart</span><b>{cartCount}</b>
          </Link>
        </div>
        <nav className={`header-links page-container ${showMobileMenu ? "mobile-open" : ""}`} aria-label="Main navigation">
          <Link to="/shop">Shop all</Link>
          <Link to="/category/vegetables">Vegetables</Link>
          <Link to="/category/fresh-fruits">Fresh fruits</Link>
          <Link to="/category/dairy-breakfast">Dairy &amp; breakfast</Link>
          <Link to="/category/snacks">Snacks</Link>
          <Link to="/category/staples">Atta, rice &amp; dal</Link>
          <Link to="/offers" className="nav-offers">Offers <span>UP TO 40% OFF</span></Link>
          <Link to="/orders">My orders</Link>
        </nav>
      </header>
    </>
  );
}
