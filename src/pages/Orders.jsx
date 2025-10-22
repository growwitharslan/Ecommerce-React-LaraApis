import { useEffect, useMemo, useState } from "react";
import axiosInstance from "../Utils/axiosInstance";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const currency = useMemo(
    () =>
      new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }),
    []
  );

  useEffect(() => {
    const fetchOrders = async (page = 1) => {
      try {
        setLoading(true);
        const res = await axiosInstance.get(`/orders?page=${page}`);

        // backend response ke hisaab se
        setOrders(res.data.data.orders || []);
        setPagination(res.data.data.pagination || null);
      } catch (err) {
        console.error(err);
        setError(err?.response?.data?.message || "Failed to load orders");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders(currentPage);
  }, [currentPage]);

  if (loading)
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border" role="status" />
        <p className="mt-3 text-light">Loading your orders…</p>
      </div>
    );

  if (error)
    return (
      <div className="container py-5">
        <div className="alert alert-danger shadow-sm rounded-3">
          <strong>Error:</strong> {error}
        </div>
      </div>
    );

  if (!orders.length)
    return (
      <div className="container py-5">
        <div className="card p-5 text-center shadow-sm rounded-4">
          <h3 className="fw-bold mb-2">No Orders Yet</h3>
          <p className="text-muted mb-0">
            You haven't placed any orders so far.
          </p>
        </div>
      </div>
    );

  return (
    <div className="container py-5">
      <h2 className="fw-bold mb-4 text-light">Your Orders ({orders.length})</h2>

      <div className="row g-4">
        {orders.map((order) => (
          <div className="col-12" key={order.id}>
            <div className="card border-0 shadow-sm rounded-4">
              {/* Header */}
              <div className="card-header bg-white border-0 p-4 pb-0 d-flex justify-content-between align-items-center">
                <div>
                  <div className="fw-semibold">Order #{order.id}</div>
                  <div className="text-muted small">
                    Placed on {new Date(order.created_at).toLocaleString()}
                  </div>
                </div>
                <div className="d-flex align-items-center gap-3">
                  <span
                    className={`badge px-3 py-2 rounded-pill ${
                      (order.status || "").toLowerCase() === "completed"
                        ? "bg-success-subtle text-success-emphasis"
                        : "bg-secondary-subtle text-secondary-emphasis"
                    }`}
                  >
                    {order.status}
                  </span>
                  <div className="fw-bold">
                    {currency.format(order.total_amount)}
                  </div>
                </div>
              </div>

              {/* Body: Items */}
              <div className="card-body p-0">
                <ul className="list-group list-group-flush">
                  {order.items?.map((item) => {
                    const p = item.product || {};
                    const img =
                      p.image_url ||
                      p.image_path ||
                      "https://via.placeholder.com/80x80.png?text=Item";
                    const lineTotal = (item.price || 0) * (item.quantity || 0);

                    return (
                      <li
                        className="list-group-item px-4 py-3 d-flex align-items-center gap-3"
                        key={item.id}
                      >
                        <img
                          src={img}
                          alt={p.name || "Product"}
                          className="rounded"
                          style={{ width: "80px" }}
                        />
                        <div className="flex-grow-1 d-flex justify-content-between">
                          <div>
                            <div className="fw-semibold">
                              {p.name || "Product"}
                            </div>
                            {p.description && (
                              <div className="text-muted small">
                                {p.description}
                              </div>
                            )}
                            <div className="text-muted small mt-1">
                              Price: {currency.format(item.price || 0)} • Qty:{" "}
                              {item.quantity}x
                            </div>
                          </div>
                          <div className="fw-bold text-end">
                            {currency.format(lineTotal)}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Footer */}
              <div className="card-footer bg-white border-0 p-4 pt-3 d-flex justify-content-end gap-3">
                <div className="text-muted small">
                  Items:{" "}
                  {order.items?.reduce((n, i) => n + (i.quantity || 0), 0)}
                </div>
                <div className="vr" />
                <div className="fw-bold">
                  Total Paid: {currency.format(order.total_amount || 0)}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {pagination && pagination.last_page > 1 && (
        <div className="d-flex justify-content-center mt-4 gap-2">
          {Array.from({ length: pagination.last_page }, (_, i) => i + 1).map(
            (page) => (
              <button
                key={page}
                className={`btn ${
                  currentPage === page ? "btn-dark" : "btn-outline-light"
                }`}
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}
