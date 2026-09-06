import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./AuthProvider";
import Loader from "../components/Loader";

export function PublicOnlyRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loader />;
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
