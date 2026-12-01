import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2 } from 'lucide-react';
import { canOpenAdminPage } from '@/lib/areas';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
  /** Admin page route; delegated managers with that area may open it. */
  adminPage?: string;
}

export function ProtectedRoute({ children, requireAdmin = false, adminPage }: ProtectedRouteProps) {
  const { user, loading, isAdmin, areas } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  if (adminPage && !canOpenAdminPage(adminPage, isAdmin, areas)) {
    return <Navigate to="/dashboard" replace />;
  }

  if (requireAdmin && !adminPage && !isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
