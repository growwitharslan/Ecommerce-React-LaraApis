
import Cart from "../components/Cart";
import Products from "../components/Products";

export default function Dashboard() {
  return (
    <>
      <div className="container mt-4">
        <h3 className="text-white text-center">Explore All Our Trendy Products</h3>
      </div>
      <Products />
      <Cart />
    </>
  )
}