
import { Link } from "react-router-dom";
import { ShoppingBasket, ArrowRight } from "lucide-react";
import "./Categories.css";

const categories = [
  {
    name: "Fresh Fruits",
    shopCategory: "Fruits",
    description: "Fresh and juicy fruits for everyday health.",
    image: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=600&auto=format&fit=crop&q=85"
  },
  {
    name: "Fresh Vegetables",
    shopCategory: "Vegetables",
    description: "Farm-fresh vegetables for healthy meals.",
    image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600&auto=format&fit=crop&q=85"
  },
  {
    name: "Dairy & Eggs",
    shopCategory: "Dairy",
    description: "Milk, cheese, butter and fresh eggs.",
    image: "https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=600&auto=format&fit=crop&q=85"
  },
  {
    name: "Rice & Grains",
    shopCategory: "Rice & Grains",
    description: "Quality rice, pulses and grains.",
    image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&auto=format&fit=crop&q=85"
  },
  {
    name: "Snacks & Chocolates",
    shopCategory: "Snacks",
    description: "Sweet treats and tasty snacks for every day.",
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600&auto=format&fit=crop&q=85"
  },
  {
    name: "Bakery",
    shopCategory: "Bakery",
    description: "Fresh bread and baked favourites.",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=85"
  }
];

function Categories() {
  return (
    <div className="categories-page">

      {/* Top Strip */}
      <div className="categories-top-strip">
        Fresh groceries, fresh savings – every day!
        <span>Free delivery on orders above ₹499</span>
      </div>

      {/* Navbar */}
      <header className="categories-navbar">

        <Link to="/" className="categories-brand">
          <ShoppingBasket size={36} />
          <div>
            <h2>FRESH MART</h2>
            <small>GROCERY & MORE</small>
          </div>
        </Link>

        <nav>
          <Link to="/">HOME</Link>
          <Link to="/shop">SHOP</Link>
          <Link className="categories-active" to="/categories">
            CATEGORIES
          </Link>
          <Link to="/offers">OFFERS</Link>
        </nav>

      </header>

      {/* Page Heading */}
      <section className="categories-heading">
        <p>FRESH MART / CATEGORIES</p>

        <h1>Explore Our Categories</h1>

        <span>
          Everything you need, all in one place. Choose your favourite category.
        </span>
      </section>

      {/* Categories Section */}
      <section className="categories-main">

        <div className="categories-title">
          <div>
            <h2>SHOP BY CATEGORY</h2>
            <p>Find your everyday grocery essentials</p>
          </div>

          <span>{categories.length} Categories</span>
        </div>

        {/* Category Cards */}
        <div className="categories-grid">

          {categories.map((category) => (
            <Link
              to={`/shop?category=${encodeURIComponent(category.shopCategory)}`}
              className="categories-card"
              key={category.name}
            >

              <div className="categories-image">
                <img
                  src={category.image}
                  alt={category.name}
                  loading="lazy"
                />
              </div>

              <div className="categories-card-info">

                <div>
                  <h3>{category.name}</h3>
                  <p>{category.description}</p>
                </div>

                <span className="categories-arrow">
                  <ArrowRight size={19} />
                </span>

              </div>

            </Link>
          ))}

        </div>

      </section>

      {/* Footer */}
      <footer className="categories-footer">
        <h2>FRESH MART</h2>

        <p>
          Fresh groceries and everyday essentials delivered to your door.
        </p>

        <span>© 2026 Fresh Mart. All rights reserved.</span>
      </footer>

    </div>
  );
}

export default Categories;
