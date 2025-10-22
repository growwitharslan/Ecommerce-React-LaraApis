import { CardElement, useElements, useStripe } from "@stripe/react-stripe-js";
import axios from "axios";
import { useContext, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { AuthContext } from "../Utils/AuthContext";
import { clearCart } from "../redux/actions/cartActions";

export default function CheckoutForm() {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { token, logout } = useContext(AuthContext);

  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const [isProcessing, setIsProcessing] = useState(false);

  // Stripe CardElement styling
  const cardStyle = {
    style: {
      base: {
        fontSize: "16px",
        color: "#495057",
        fontFamily: "Roboto, sans-serif",
        "::placeholder": { color: "#adb5bd" },
        padding: "12px",
      },
      invalid: { color: "#fa755a" },
    },
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    if (!token) {
      toast.error("You must be logged in to complete payment.");
      return;
    }

    if (!cart.length) {
      toast.warning("Your cart is empty!");
      return;
    }

    setIsProcessing(true);

    try {
      // 1️⃣ Create Stripe payment method
      const { error, paymentMethod } = await stripe.createPaymentMethod({
        type: "card",
        card: elements.getElement(CardElement),
      });
      if (error) throw error;

      // 2️⃣ Create PaymentIntent on backend
      const { data: paymentIntentData } = await axios.post(
        "http://localhost:8000/api/create-payment-intent",
        { paymentMethodId: paymentMethod.id },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const { clientSecret } = paymentIntentData;

      // 3️⃣ Confirm Payment
      const { error: confirmError } = await stripe.confirmCardPayment(
        clientSecret
      );
      if (confirmError) throw confirmError;

      toast.success("Payment successful!");

      // 4️⃣ Store Order
      const { data: orderResponse } = await axios.post(
        "http://localhost:8000/api/store-order",
        { cartItems: cart, totalAmount: subtotal },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (orderResponse?.message === "Order created successfully") {
        dispatch(clearCart());
        localStorage.removeItem("cart");
        toast.success("Order saved successfully!");

        // Redirect to order confirmation page with order details
        navigate("/order/confirmation", {
          state: {
            order: {
              id: orderResponse.data.id,
              cartItems: cart,
              subtotal,
            },
          },
        });
      }
    } catch (err) {
      console.error(err);
      if (err.response?.status === 401) {
        toast.error("Session expired. Please login again.");
        logout();
      } else if (err.message) {
        toast.error(err.message);
      } else {
        toast.error("Something went wrong during payment.");
      }
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="checkout-container container my-5">
      <div className="row">
        {/* Left: Cart Summary */}
        <div className="col-lg-5 mb-4">
          <div className="card shadow-sm p-4 rounded-4">
            <h4 className="fw-bold mb-3">Order Summary</h4>
            <ul className="list-group list-group-flush">
              {cart.map((item) => (
                <li
                  key={item.id}
                  className="list-group-item d-flex justify-content-between align-items-center"
                >
                  <div className="d-flex align-items-center gap-2">
                    <img
                      src={item.image_path}
                      alt={item.name}
                      style={{
                        width: "50px",
                        height: "50px",
                        objectFit: "cover",
                        borderRadius: "5px",
                      }}
                    />
                    <div>
                      <div className="fw-semibold">{item.name}</div>
                      <small className="text-muted">Qty: {item.quantity}</small>
                    </div>
                  </div>
                  <span>${(item.price * item.quantity).toFixed(2)}</span>
                </li>
              ))}
              <li className="list-group-item d-flex justify-content-between fw-bold">
                <span>Total</span>
                <span>${subtotal.toFixed(2)}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Right: Payment Form */}
        <div className="col-lg-7">
          <div className="card shadow-sm p-4 rounded-4">
            <h4 className="fw-bold mb-3">Payment Details</h4>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <CardElement options={cardStyle} />
              </div>
              <button
                type="submit"
                className="btn btn-primary w-100 py-2 fw-semibold"
                disabled={isProcessing || !stripe || !elements}
              >
                {isProcessing
                  ? `Processing $${subtotal.toFixed(2)}...`
                  : `Pay $${subtotal.toFixed(2)}`}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
