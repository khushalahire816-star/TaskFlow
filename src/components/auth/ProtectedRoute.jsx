import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export function AuthInitializingScreen() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
        backgroundColor: 'var(--bg-surface)',
      }}
    >
      <div
        className="bauhaus-card"
        style={{
          padding: '2rem 2.5rem',
          textAlign: 'center',
          maxWidth: '360px',
          width: '100%',
        }}
      >
        <div
          style={{
            width: '44px',
            height: '44px',
            margin: '0 auto 1rem',
            backgroundColor: 'var(--color-primary-container)',
            border: '2px solid var(--color-outline)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--shadow-3)',
            fontWeight: 800,
            fontFamily: 'var(--font-headline)',
            fontSize: '1.25rem',
          }}
        >
          ▲
        </div>
        <div
          className="font-headline"
          style={{
            fontWeight: 800,
            fontSize: '1rem',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            marginBottom: '0.35rem',
          }}
        >
          Verifying Session
        </div>
        <div
          className="font-mono"
          style={{
            fontSize: '0.75rem',
            color: 'var(--color-text-muted)',
          }}
        >
          AUTH_GATE // SYNCHRONIZING...
        </div>
      </div>
    </div>
  );
}

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, isInitializing } = useAuth();
  const location = useLocation();

  if (isInitializing) {
    return <AuthInitializingScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
