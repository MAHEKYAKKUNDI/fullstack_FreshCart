import { useLocation, useNavigate } from "react-router-dom";
import { useStore } from "../StoreContext.jsx";

export function useCartAddAction() {
  const { user, addToCart } = useStore();
  const navigate = useNavigate();
  const location = useLocation();

  return (product, quantity = 1) => {
    if (user) return addToCart(product, quantity);

    const from = `${location.pathname}${location.search}${location.hash}`;
    navigate("/login", {
      state: {
        from,
        cartAction: { productId: String(product.id), quantity },
      },
    });
    return false;
  };
}
