import { Navigate } from "react-router-dom";

export default function PublicRoute({ children }) {
  const token = localStorage.getItem("token");
  const user = localStorage.getItem("user");

  if (token && user) {
    // Redirect to My Trips if already authenticated
    return <Navigate to="/trips" replace />;
  }

  return children;
}
