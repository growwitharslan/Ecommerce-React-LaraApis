import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { addToCart } from "../redux/actions/cartActions";
import axiosInstance from "../Utils/axiosInstance";
import Button from "./Button";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const perPage = 9;
  const [error, setError] = useState(null);
  const dispatch = useDispatch();

  const handleAddToCart = (product) => {
    dispatch(addToCart(product));
    toast.success(`${product.name} added to cart`);
  };

  useEffect(() => {
    const fetchProducts = async (page = 1) => {
      setLoading(true);
      try {
        const res = await axiosInstance.get(
          `/products?per_page=${perPage}&page=${page}`
        );
        setProducts(res.data.data);
        setPagination(res.data.pagination);
        setLoading(false);
      } catch (err) {
        setError(err);
        setLoading(false);
        console.error(err);
      }
    };

    fetchProducts(currentPage);
  }, [currentPage]);

  return (
    <div className="container mt-4">
      <div className="row">
        <div className="col-12">
          <div
            className="card p-4 text-white"
            style={{ backgroundColor: "rgba(255, 255, 255, 1)" }}
          >
            <div className="text-center">
              <p className="text-dark">
                Browse through our collection of products. Whether you're
                looking for the latest gadgets, stylish apparel, or unique
                accessories, we've got something for everyone.
              </p>
            </div>

            {loading ? (
              <div className="text-center my-4">
                <span>Loading products...</span>
              </div>
            ) : error ? (
              <div className="text-center my-4 text-danger">
                <span>
                  {typeof error === "string"
                    ? error
                    : "Failed to load products."}
                </span>
              </div>
            ) : products.length === 0 ? (
              <div>No products found</div>
            ) : (
              <>
                <div className="d-flex justify-content-evenly align-items-center flex-wrap gap-3">
                  {products.map((product) => (
                    <div
                      className="card col-lg-3 col-md-6 col-12 mb-4"
                      key={product.id}
                      style={{
                        boxShadow: "rgba(0, 0, 0, 0.56) 0px 22px 70px 4px",
                      }}
                    >
                      <div
                        className="card h-100 shadow-sm border-light rounded"
                        style={{
                          transition: "transform 0.3s ease-in-out",
                        }}
                      >
                        {product.image_path && (
                          <img
                            src={product.image_path}
                            className="card-img-top"
                            alt={product.name}
                            style={{
                              objectFit: "contain",
                              height: "200px",
                              borderBottom: "1px solid #ddd",
                            }}
                          />
                        )}
                        <div className="card-body d-flex flex-column justify-content-between">
                          <h5 className="card-title">{product.name}</h5>
                          <p
                            className="card-text"
                            style={{
                              height: "70px",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            {product.description}
                          </p>
                          <span
                            className="d-block mb-3"
                            style={{ fontSize: "1.1rem", fontWeight: "bold" }}
                          >
                            Price: ${product.price}
                          </span>
                          <div className="d-flex justify-content-center mt-auto">
                            <Button
                              onClick={() => handleAddToCart(product)}
                              name="Add to Cart"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="d-flex justify-content-center my-3">
                  {Array.from(
                    { length: pagination.last_page },
                    (_, i) => i + 1
                  ).map((page) => (
                    <button
                      key={page}
                      className={`btn mx-1 ${
                        currentPage === page ? "btn-dark" : "btn-outline-dark"
                      }`}
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
