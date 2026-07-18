import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

interface Props {
  children: React.ReactNode;
  requireAuth?: boolean;
  requireAdmin?: boolean;
}

const ProtectedRoute = ({ children, requireAuth, requireAdmin }: Props) => {
  const { user, isAdmin, isDemo, loading, openAuthPrompt } = useAuth();

  const blocked =
    (requireAdmin && (!user || !isAdmin)) ||
    (requireAuth && !user) ||
    (!user && !isDemo);

  useEffect(() => {
    // For premium features (no special requirement), surface the sign-in modal
    // over the public home page instead of a hard redirect to /auth.
    if (!loading && blocked && !requireAuth && !requireAdmin) {
      openAuthPrompt();
    }
  }, [loading, blocked, requireAuth, requireAdmin, openAuthPrompt]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  // Admin-only routes
  if (requireAdmin) {
    if (!user) return <Navigate to="/auth" replace />;
    if (!isAdmin) return <Navigate to="/" replace />;
    return <>{children}</>;
  }

  // Routes requiring a real signed-in account (no demo)
  if (requireAuth && !user) {
    return <Navigate to="/auth" replace />;
  }

  // Premium routes: allow signed-in users or demo mode; otherwise bounce home
  // (the global AuthModal is opened via the effect above).
  if (!user && !isDemo) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
