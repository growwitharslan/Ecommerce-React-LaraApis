import { Navigate } from "react-router-dom";
const LoginRouteCheck = ({ element }) => {
  const token = localStorage.getItem("token");
  if (token) {
    return <Navigate to="/" replace />;
  }

  return element;
};

export default LoginRouteCheck;
