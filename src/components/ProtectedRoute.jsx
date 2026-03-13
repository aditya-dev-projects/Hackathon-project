import { Navigate } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';

export function ProtectedRoute({ children, allowedRole = null }) {
    const { profile, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (!profile) {
        return <Navigate to="/auth" replace />;
    }

    if (allowedRole && profile.role !== allowedRole) {
        return <Navigate to="/marketplace" replace />;
    }

    return children;
}
