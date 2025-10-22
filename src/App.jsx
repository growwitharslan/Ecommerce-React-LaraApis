import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Bounce, ToastContainer } from "react-toastify";

import CheckoutForm from "./components/CheckoutForm";
import LoginRouteCheck from "./components/LoginRouteCheck";
import ProtectedRoute from "./components/ProtectedRoute";
import AppLayout from "./layouts/AppLayout";

import AdminDashboard from "./pages/AdminDashboard";
import CartPage from "./pages/CartPage";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import OrderConfirmation from "./pages/OrderConfirmation";
import Orders from "./pages/Orders";
import ProductForm from "./pages/ProductForm";
import ProfilePage from "./pages/ProfilePage";
import Register from "./pages/Register";

import { AuthProvider } from "./Utils/AuthContext";

// Stripe publishable key from environment variable
const stripePromise = loadStripe(import.meta.env.VITE_APP_STRIPE_KEY);

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        {/* ToastContainer globally for all pages */}
        <ToastContainer
          position="bottom-right"
          autoClose={5000}
          hideProgressBar={false}
          closeOnClick
          pauseOnHover
          draggable
          theme="dark"
          transition={Bounce}
        />

        <AppLayout>
          <Routes>
            {/* Public Routes */}
            <Route
              path="/register"
              element={<LoginRouteCheck element={<Register />} />}
            />
            <Route
              path="/login"
              element={<LoginRouteCheck element={<Login />} />}
            />

            {/* User / Protected Routes */}
            <Route
              path="/"
              element={<ProtectedRoute element={<Dashboard />} />}
            />
            <Route
              path="/cart"
              element={<ProtectedRoute element={<CartPage />} />}
            />
            <Route
              path="/cart/pay"
              element={
                <Elements stripe={stripePromise}>
                  <ProtectedRoute element={<CheckoutForm />} />
                </Elements>
              }
            />
            <Route
              path="/order/confirmation"
              element={<ProtectedRoute element={<OrderConfirmation />} />}
            />
            <Route
              path="/my-orders"
              element={<ProtectedRoute element={<Orders />} />}
            />
            <Route
              path="/profile"
              element={<ProtectedRoute element={<ProfilePage />} />}
            />

            {/* Admin Routes */}
            <Route
              path="/admin"
              element={<ProtectedRoute element={<AdminDashboard />} />}
            />
            <Route
              path="/admin/create-product"
              element={<ProtectedRoute element={<ProductForm />} />}
            />
          </Routes>
        </AppLayout>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
