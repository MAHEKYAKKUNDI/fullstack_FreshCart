
import { Link } from "react-router-dom";
import { ShoppingCart, Search, User } from "lucide-react";

function Navbar() {
  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        Fresh<span>Cart</span>
      </Link>

      <div className="search-box">
        <input type="text" placeholder="Search fresh groceries..." />
        <button><Search size={20} /></button>
      </div>

      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/products">Products</Link>
        <Link to="/cart">
          <ShoppingCart size={20} /> Cart
        </Link>
        <Link to="/login">
          <User size={20} /> Login
        </Link>
      </div>
    </nav>
  );
}

export default Navbar;
