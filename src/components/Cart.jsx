import { useEffect } from "react";
import { FaMinus, FaPlus } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  decreaseQuantity,
  increaseQuantity,
  removeFromCart,
} from "../redux/actions/cartActions";

export default function Cart() {
  const cart = useSelector((state) => state.cart || []);
  const dispatch = useDispatch();

  const handleRemoveFromCart = (id) => {
    dispatch(removeFromCart(id));
  };
  const handleIncreaseQuantity = (id) => {
    dispatch(increaseQuantity(id));
  };
  const handleDecreaseQuantity = (id) => {
    dispatch(decreaseQuantity(id));
  };

  const subtotal = cart.reduce(
    (total, item) =>
      total + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  const formatCurrency = (num) =>
    new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: "USD",
    }).format(num || 0);

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);
  return (
    <div className="container my-5">
      <div className="card shadow-sm cart-card custom-cart-width">
        <div className="card-body p-4">
          <h2 className="h4 text-center mb-4">Your Cart</h2>

          {cart.length > 0 ? (
            <>
              <ul className="list-group list-group-flush mb-3">
                {cart.map((item) => (
                  <li
                    key={item.id}
                    className="list-group-item px-0 py-3 d-flex align-items-center justify-content-between"
                  >
                    <div className="d-flex align-items-center">
                      {item.image_path && (
                        <img
                          src={item.image_path}
                          alt={item.name}
                          className="cart-item-img me-3"
                          loading="lazy"
                        />
                      )}
                      <div>
                        <h5 className="h6 mb-1">{item.name}</h5>
                        <p className="text-muted mb-0">
                          {formatCurrency(item.price)}
                        </p>
                        <p className="text-muted mb-0">Qty: {item.quantity}</p>
                      </div>
                    </div>
                    {/* Quantity controls in a card-like style */}
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        background: "#f8f9fa",
                        borderRadius: "0.5rem",
                        boxShadow: "0 1px 4px rgba(0,0,0,0.07)",
                        padding: "0.25rem 0.75rem",
                        minWidth: "110px",
                        justifyContent: "center",
                        gap: "10px",
                      }}
                    >
                      <button
                        className="decreasebtn"
                        onClick={() => handleDecreaseQuantity(item.id)}
                        aria-label={`Decrease quantity of ${item.name}`}
                      >
                        <FaMinus />
                      </button>
                      <span
                        style={{
                          minWidth: "24px",
                          textAlign: "center",
                          fontWeight: "bold",
                        }}
                      >
                        {item.quantity}
                      </span>
                      <button
                        className="increasebtn"
                        onClick={() => handleIncreaseQuantity(item.id)}
                        aria-label={`Increase quantity of ${item.name}`}
                      >
                        <FaPlus />
                      </button>
                    </div>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm fw-semibold"
                      onClick={() => handleRemoveFromCart(item.id)}
                      aria-label={`Remove ${item.name} from cart`}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
              <hr />
              <div className="d-flex justify-content-end align-items-center">
                <span className="me-3 fw-semibold">Subtotal:</span>
                <span className="h5 mb-0">{formatCurrency(subtotal)}</span>
              </div>
              <div className="checkout d-flex justify-content-end mt-4">
                <Link
                  to="/cart/pay"
                  className="btn btn-primary stripe-checkout-btn"
                >
                  Pay with Stripe
                </Link>
              </div>
            </>
          ) : (
            <p className="text-center text-muted mb-0">Your cart is empty.</p>
          )}
        </div>
      </div>
    </div>
  );
}
