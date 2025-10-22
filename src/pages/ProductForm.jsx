import React, { useState } from "react";
import { toast } from "react-toastify";
import axiosInstance from "../Utils/axiosInstance";

export default function ProductsForm() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(null);
  const [price, setPrice] = useState("");
  const [error, setError] = useState(null);

  const handleImageChange = (e) => {
    setImage(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    if (!token) {
      setError("You must be logged in to submit the form.");
      return;
    }
    const formData = new FormData();
    formData.append("name", name);
    formData.append("description", description);
    formData.append("image", image);
    formData.append("price", price);
    try {
      const res = await axiosInstance.post("/products", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      if (res) {
        toast.success("Product Created successfully");
        setName("");
        setDescription("");
        setPrice("");
        setImage(null);
        setError(null);
      }
    } catch (err) {
      const msg =
        err.response?.data?.message || "Something went wrong, try again!";
      toast.error(msg);
      setError(msg);
    }
  };

  return (
    <div
      style={{
        maxWidth: 500,
        margin: "2rem auto",
        padding: "2rem",
        backgroundColor: "rgba(88, 45, 156, 0.78)",
      }}
    >
      <h1
        style={{ textAlign: "center", marginBottom: "1.5rem", color: "#fff" }}
      >
        Product Form
      </h1>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "1rem" }}>
          <label
            htmlFor="name"
            style={{
              display: "block",
              marginBottom: ".5rem",
              fontWeight: "bold",
              color: "#fff",
            }}
          >
            Product Name
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter product name"
            required
            style={{
              width: "100%",
              padding: ".5rem",
              borderRadius: 4,
              border: "1px solid #ccc",
            }}
          />
        </div>
        <div style={{ marginBottom: "1rem" }}>
          <label
            htmlFor="description"
            style={{
              display: "block",
              marginBottom: ".5rem",
              fontWeight: "bold",
              color: "#fff",
            }}
          >
            Description
          </label>
          <textarea
            id="description"
            name="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter product description"
            required
            rows={4}
            style={{
              width: "100%",
              padding: ".5rem",
              borderRadius: 4,
              border: "1px solid #ccc",
            }}
          />
        </div>
        <div style={{ marginBottom: "1rem" }}>
          <label
            htmlFor="file"
            style={{
              display: "block",
              marginBottom: ".5rem",
              fontWeight: "bold",
              color: "#fff",
            }}
          >
            Product Image
          </label>
          <input
            type="file"
            id="file"
            name="file"
            accept="image/*"
            onChange={handleImageChange}
            style={{ width: "100%" }}
          />
        </div>
        <div style={{ marginBottom: "1rem" }}>
          <label
            htmlFor="price"
            style={{
              display: "block",
              marginBottom: ".5rem",
              fontWeight: "bold",
              color: "#fff",
            }}
          >
            Unit Price
          </label>
          <input
            type="number"
            id="price"
            name="price"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="Enter product Price"
            required
            style={{
              width: "100%",
              padding: ".5rem",
              borderRadius: 4,
              border: "1px solid #ccc",
            }}
          />
        </div>
        {error && <p style={{ color: "red", marginBottom: "1rem" }}>{error}</p>}
        <button
          style={{
            width: "100%",
            padding: ".75rem",
            background: "#007bff",
            color: "#fff",
            border: "none",
            borderRadius: 4,
            fontWeight: "bold",
            cursor: "pointer",
          }}
        >
          Submit
        </button>
      </form>
    </div>
  );
}
