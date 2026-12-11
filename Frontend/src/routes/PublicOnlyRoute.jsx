import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { APP_ROUTES } from "../utils/constants";
import { FullPageLoader } from "../components/ui/Spinner";

export function PublicOnlyRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <FullPageLoader message="Checking session..." />;
  }

  if (isAuthenticated) {
    const redirectTo = location.state?.from?.pathname || APP_ROUTES.HOME;
    return <Navigate to={redirectTo} replace />;
  }

  return children ?? <Outlet />;
}
