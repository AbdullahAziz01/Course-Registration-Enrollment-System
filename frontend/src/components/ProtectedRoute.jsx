import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  const loc = useLocation();

  if (loading) {
    return (
      <div className="page" style={{ paddingTop: '4rem', textAlign: 'center' }}>
        <div className="skeleton" style={{ height: 40, maxWidth: 200, margin: '0 auto' }} />
        <p style={{ color: 'var(--muted)', marginTop: 16 }}>Loading…</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: loc }} replace />;
  }

  if (roles && !roles.includes(user.Role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
