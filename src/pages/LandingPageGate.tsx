import { useAuth } from "../auth/AuthProvider";
import { Navigate } from "react-router-dom";
import LandingPage from "./LandingPage";
import Loader from "../components/Loader";

export default function LandingPageGate() {
  const { user, loading } = useAuth();
  if (loading) return <Loader />;
  if (user) return <Navigate to="/workspace" replace />;
  return <LandingPage />;
}
