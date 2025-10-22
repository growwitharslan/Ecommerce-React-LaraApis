import "bootstrap/dist/js/bootstrap.bundle.min.js";
import { useContext, useMemo } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { AuthContext } from "../Utils/AuthContext"; // Import the context

export default function Navbar() {
  const { user, token, logout } = useContext(AuthContext); // Use context to get token and user
  const cartState = useSelector((s) => s.cart);
  const count = useMemo(() => {
    const items = Array.isArray(cartState)
      ? cartState
      : Array.isArray(cartState?.cart)
      ? cartState.cart
      : [];
    return items.reduce((sum, it) => sum + (it?.quantity ?? 1), 0);
  }, [cartState]);

  const handleLogout = () => {
    logout();
  };

  return (
    <nav className="navbar navbar-expand-lg sticky-navbar navbar-light bg-white shadow-sm">
      <div className="container">
        <Link to="/" className="navbar-brand">
          <img
            src="/favpng_77d3911c92290e93fb5971f4bfe6bd96.png"
            alt="Logo"
            height={40}
          />
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto mb-2 mb-lg-0 d-flex align-items-center">
            {token ? (
              <>
                <li className="nav-item">
                  <Link to="/" className="nav-link">
                    Home
                  </Link>
                </li>

                <li className="nav-item position-relative">
                  <Link to="/cart" className="nav-link position-relative">
                    Cart
                    {count > 0 && <span className="countbadge">{count}</span>}
                  </Link>
                </li>

                <li className="nav-item dropdown">
                  {user && user.profile ? (
                    <button
                      className="nav-link dropdown-toggle d-flex align-items-center"
                      id="profileDropdown"
                      data-bs-toggle="dropdown"
                      aria-expanded="false"
                      type="button"
                    >
                      <img
                        src={user.profile || "/default-profile.png"} // Default fallback
                        alt="User Profile"
                        className="profile-image"
                      />
                    </button>
                  ) : (
                    <button
                      className="nav-link dropdown-toggle d-flex align-items-center"
                      id="profileDropdown"
                      data-bs-toggle="dropdown"
                      aria-expanded="false"
                      type="button"
                    >
                      <img
                        src="/default-profile.png"
                        alt="Default Profile"
                        className="profile-image"
                      />
                    </button>
                  )}

                  <ul
                    className="dropdown-menu"
                    aria-labelledby="profileDropdown"
                  >
                    <li>
                      <Link to="/profile" className="dropdown-item">
                        My Profile
                      </Link>
                    </li>
                    <li>
                      <Link to="/my-orders" className="dropdown-item">
                        Orders
                      </Link>
                    </li>
                    <li>
                      <Link to="/profile" className="dropdown-item">
                        Next Link
                      </Link>
                    </li>
                    <hr />
                    <li>
                      <button
                        className="dropdown-item text-danger"
                        onClick={handleLogout}
                      >
                        Logout
                      </button>
                    </li>
                  </ul>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item">
                  <Link to="/login" className="nav-link">
                    Login
                  </Link>
                </li>
                <li className="nav-item">
                  <Link to="/register" className="nav-link">
                    Register
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}
