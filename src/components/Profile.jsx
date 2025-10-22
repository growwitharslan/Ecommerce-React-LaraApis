import { useContext } from "react";
import { AuthContext } from "../Utils/AuthContext";

export default function Profile() {
  const { user } = useContext(AuthContext);

  if (!user) {
    return (
      <div className="text-center text-white mt-5">
        <p>No user data available. Please login.</p>
      </div>
    );
  }

  return (
    <div className="container d-flex justify-content-center align-items-center min-vh-100">
      <div
        className="card profile-card shadow-lg p-4"
        style={{ maxWidth: "400px" }}
      >
        <div className="text-center mb-4">
          <img
            src={user?.profile || "/public/default.jpg"}
            alt={user?.name || "User"}
            className="rounded-circle profile-avatar mb-3"
            style={{ width: "120px", height: "120px", objectFit: "cover" }}
          />
          <h2 className="profile-name">{user?.name}</h2>
          <p className="profile-email">{user?.email}</p>
          {/* Future: optional edit button */}
          {/* <button className="btn btn-outline-primary mt-2">Edit Profile</button> */}
        </div>
        <hr />
        {/* Future: additional user details */}
      </div>
    </div>
  );
}
