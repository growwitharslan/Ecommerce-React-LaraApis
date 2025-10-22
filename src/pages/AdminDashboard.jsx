import axios from "axios";
import { useEffect, useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { AuthContext } from "../Utils/AuthContext";  

export default function AdminDashboard() {
  const { token } = useContext(AuthContext);  
  const navigate = useNavigate();  

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");

  const truncateDescription = (description) => {
    if (description.length > 50) {
      return description.slice(0, 50) + "...";
    }
    return description;
  };

  useEffect(() => {
    if (!token) {
      toast.error("You are not logged in, please login.");
      navigate("/login");  // Redirect if no token is present
      return;
    }

    const fetchProducts = async () => {
      try {
        const res = await axios.get("http://127.0.0.1:8000/api/products", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setProducts(res.data.data);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setError(err);
      }
    };


    fetchProducts();
  }, [token, navigate]);  // Re-fetch data if the token or navigate changes

  const deleteProduct = async (id) => {
    try {
      const res = await axios.delete(`http://127.0.0.1:8000/api/products/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.data) {
        setProducts((prevProducts) =>
          prevProducts.filter((product) => product.id !== id)
        );
        toast.success("Product deleted successfully");
      }
    } catch (err) {
      console.log(err);
      toast.error("Failed to delete product");
    }
  };

  const handleEditClick = (product) => {
    setEditProduct(product);
    setEditName(product.name);
    setEditDescription(product.description);
    setShowModal(true);
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditProduct(null);
    setEditName("");
    setEditDescription("");
  };

  const handleModalSave = async () => {
    try {
      const res = await axios.put(
        `http://127.0.0.1:8000/api/products/${editProduct.id}`,
        { name: editName, description: editDescription },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (res.data) {
        setProducts((prevProducts) =>
          prevProducts.map((p) =>
            p.id === editProduct.id
              ? { ...p, name: editName, description: editDescription }
              : p
          )
        );
        toast.success("Product updated successfully");
        handleModalClose();
      }
    } catch (error) {
      toast.error("Error updating product");
    }
  };

  if (loading) return <p className="text-white text-center">Loading...</p>;
  if (error) return <p className="text-white text-center">Error: {error.message}</p>;

  return (
    <>
      <h1 className="text-white text-center">This for Admin Features</h1>
      <p className="text-white text-center">Manage users and products from this page.</p>

      <h2 className="text-white text-center mt-5">Products</h2>
      <p className="text-white text-center">List of products fetched from the API.</p>

      {products.length === 0 ? (
        <p className="text-muted">No products found</p>
      ) : (
        <>
          <div className="d-flex justify-content-end mb-2 w-75 mx-auto">
            <Link to="/create-product" className="btn btn-primary">Add new Product</Link>
          </div>
          <table className="table table-striped table-dark w-75 mx-auto my-2">
            <thead>
              <tr>
                <th className="col-1" scope="col">ID</th>
                <th className="col-2" scope="col">Name</th>
                <th className="col-3" scope="col">Description</th>
                <th className="col-3" scope="col">Image</th>
                <th className="col-3" scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <th scope="row">{p.id}</th>
                  <td>{p.name}</td>
                  <td>{truncateDescription(p.description)}</td>
                  <td>
                    <img src={p.image_path} alt={p.name} style={{ width: "100px", height: "100px", objectFit: "contain" }} />
                  </td>
                  <td>
                    <button className="btn btn-warning btn-sm mx-1" onClick={() => handleEditClick(p)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => { deleteProduct(p.id) }}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {/* Bootstrap Modal */}
      {showModal && (
        <div className="modal show d-block" tabIndex="-1" role="dialog" style={{ background: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog" role="document">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Edit Product</h5>
                <button type="button" className="close" onClick={handleModalClose}>
                  <span>&times;</span>
                </button>
              </div>
              <div className="modal-body">
                <div className="form-group">
                  <label>Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                  />
                </div>
                <div className="form-group mt-2">
                  <label>Description</label>
                  <textarea
                    className="form-control"
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleModalClose}>Close</button>
                <button type="button" className="btn btn-primary" onClick={handleModalSave}>Save changes</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
