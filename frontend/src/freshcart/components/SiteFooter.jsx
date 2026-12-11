import { ArrowRight, Camera, UsersRound, Mail, MapPin, Phone } from "lucide-react";
import { Link } from "react-router-dom";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="page-container">
        <div className="footer-top">
          <div className="footer-about">
            <Link to="/" className="freshcart-logo footer-logo"><span className="logo-mark"><span></span><span></span><span></span></span><span className="logo-word">Fresh<span>Cart</span><small>GROCERIES IN A JIFFY</small></span></Link>
            <p>Your neighborhood grocery run, made lighter. Fresh picks and everyday essentials, at your door in a jiffy.</p>
            <div className="footer-socials"><a href="https://instagram.com" aria-label="Instagram"><Camera size={17} /></a><a href="https://facebook.com" aria-label="Facebook"><UsersRound size={17} /></a></div>
          </div>
          <div className="footer-links"><h3>FreshCart</h3><Link to="/shop">Shop all</Link><Link to="/offers">Offers</Link><Link to="/orders">My orders</Link><Link to="/account">My account</Link></div>
          <div className="footer-links"><h3>Categories</h3><Link to="/category/vegetables">Vegetables</Link><Link to="/category/fresh-fruits">Fresh fruits</Link><Link to="/category/dairy-breakfast">Dairy &amp; breakfast</Link><Link to="/category/staples">Atta, rice &amp; dal</Link></div>
          <div className="footer-contact"><h3>We're here to help</h3><p><MapPin size={15} /> Indiranagar, Bengaluru</p><p><Phone size={15} /> +91 80 4567 8900</p><p><Mail size={15} /> hello@freshcart.example</p><Link to="/orders">Order help <ArrowRight size={14} /></Link></div>
        </div>
        <div className="footer-bottom"><span>© 2026 FreshCart. Made for everyday living.</span><span>Privacy · Terms · Refund policy</span></div>
      </div>
    </footer>
  );
}
