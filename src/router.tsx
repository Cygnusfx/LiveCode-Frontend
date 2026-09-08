import { createBrowserRouter } from "react-router-dom";
import { ProtectedRoute } from "./auth/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import RegisterPage from "./pages/RegisterPage";
import EditorPage from "./pages/EditorPage";
import SettingsPage from "./pages/SettingsPage";
import SharedPage from "./pages/SharedPage";
import { PublicOnlyRoute } from "./auth/PublicOnlyRoute";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import LandingPageGate from "./pages/LandingPageGate";

export const router = createBrowserRouter([
  {
    element: <PublicOnlyRoute />,
    children: [
      { path: "/login", element: <LoginPage /> },
      { path: "/register", element: <RegisterPage /> },
      { path: "/forgot-password", element: <ForgotPasswordPage /> },
    ],
  },
  { path: "/reset-password", element: <ResetPasswordPage /> },
  { path: "/", element: <LandingPageGate /> },
  {
    element: <ProtectedRoute />,
    children: [
      { path: "/workspace", element: <DashboardPage /> },
      { path: "/editor/:roomId", element: <EditorPage /> },
      { path: "/settings", element: <SettingsPage /> },
      { path: "/shared", element: <SharedPage /> },
    ],
  },
]);
