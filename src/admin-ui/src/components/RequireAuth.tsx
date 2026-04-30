import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSessionStore } from "../store/useSessionStore";

export function RequireAuth() {
  const token = useSessionStore((s) => s.token);
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
