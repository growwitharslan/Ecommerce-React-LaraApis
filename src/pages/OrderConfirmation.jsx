import { Link, useLocation } from "react-router-dom";

export default function OrderConfirmation() {
  const location = useLocation();
  const order = location.state?.order;

  if (!order) {
    return (
      <div className="order-container text-center py-5">
        <h2 className="text-danger mb-3">No order found</h2>
        <Link to="/" className="btn btn-outline-primary">
          Go to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="order-container d-flex justify-content-center align-items-center py-5">
      <div
        className="order-card shadow-lg p-4 rounded-4 bg-white w-100"
        style={{ maxWidth: "700px" }}
      >
        <div className="text-center mb-4">
          <div className="order-icon mb-3">
            <i
              className="bi bi-check-circle-fill text-success"
              style={{ fontSize: "3rem" }}
            ></i>
          </div>
          <h2 className="fw-bold text-success">Thank You for Your Order!</h2>
          <p className="text-muted mb-0">
            Your order has been placed successfully.
          </p>
        </div>

        <div className="order-summary mb-4">
          <div className="d-flex justify-content-between border-bottom pb-2 mb-2">
            <span className="fw-semibold text-secondary">Order ID</span>
            <span className="fw-bold text-dark">#{order.id}</span>
          </div>
          <div className="d-flex justify-content-between">
            <span className="fw-semibold text-secondary">Total Amount</span>
            <span className="fw-bold text-dark">${order.subtotal}</span>
          </div>
        </div>

        <h5 className="fw-bold mb-3">Order Items</h5>
        <ul className="list-group mb-4">
          {order.cartItems.map((item) => (
            <li
              key={item.id}
              className="list-group-item border-0 border-bottom py-3 d-flex align-items-center justify-content-between"
            >
              <div className="d-flex align-items-center gap-3">
                <img
                  src={item.image_path}
                  alt={item.name}
                  className="order-item-image rounded"
                />
                <div>
                  <span className="fw-semibold d-block text-dark">
                    {item.name}
                  </span>
                  <small className="text-muted">Qty: {item.quantity}</small>
                </div>
              </div>
              <span className="fw-bold text-dark">
                ${(item.price * item.quantity).toFixed(2)}
              </span>
            </li>
          ))}
        </ul>

        <div className="text-center">
          <Link
            to="/"
            className="btn btn-success px-4 rounded-pill fw-semibold"
          >
            <i className="bi bi-house-door me-2"></i> Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
