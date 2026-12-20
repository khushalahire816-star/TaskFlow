export default function AuthLayout({ tag, eyebrow, title, subtitle, children }) {
  const isMockMode = import.meta.env.VITE_USE_MOCK_AUTH === 'true';

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--bg-surface)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem 1.25rem',
      }}
    >
      {/* Brand Lockup */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          marginBottom: '2rem',
        }}
      >
        <div
          style={{
            width: '40px',
            height: '40px',
            backgroundColor: 'var(--color-primary-container)',
            border: '2px solid var(--color-outline)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--shadow-3)',
            fontWeight: 800,
            fontFamily: 'var(--font-headline)',
            fontSize: '1.2rem',
          }}
        >
          ▲
        </div>
        <div>
          <span
            className="font-headline"
            style={{
              fontSize: '1.4rem',
              fontWeight: 800,
              letterSpacing: '-0.02em',
              textTransform: 'uppercase',
              display: 'block',
              lineHeight: 1.1,
            }}
          >
            TaskBauhaus
          </span>
          <span
            className="font-mono"
            style={{
              fontSize: '0.68rem',
              color: 'var(--color-text-muted)',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
            }}
          >
            BAUHAUS_OS v2.4
          </span>
        </div>
      </div>

      {/* Main Auth Card */}
      <div
        className="bauhaus-card bauhaus-card-hero"
        style={{
          width: '100%',
          maxWidth: '480px',
          padding: '2.25rem 2rem 2rem',
          position: 'relative',
          backgroundColor: 'var(--bg-surface-lowest)',
        }}
      >
        {/* Terminal Tag */}
        <div
          style={{
            position: 'absolute',
            top: '-14px',
            left: '20px',
            backgroundColor: 'var(--color-primary-container)',
            color: 'var(--on-primary-container)',
            fontFamily: 'var(--font-mono)',
            fontWeight: 800,
            fontSize: '0.75rem',
            padding: '0.2rem 0.65rem',
            border: '2px solid var(--color-outline)',
            boxShadow: 'var(--shadow-2)',
          }}
        >
          {tag}
        </div>

        <div style={{ marginBottom: '1.75rem', marginTop: '0.25rem' }}>
          <span
            className="font-headline"
            style={{
              fontSize: '0.75rem',
              fontWeight: 800,
              color: 'var(--color-tertiary)',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              display: 'block',
              marginBottom: '0.25rem',
            }}
          >
            {eyebrow}
          </span>
          <h1
            className="font-headline"
            style={{
              fontSize: 'clamp(1.75rem, 4vw, 2.25rem)',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '-0.02em',
              lineHeight: 1.1,
              marginBottom: '0.5rem',
            }}
          >
            {title}
          </h1>
          {subtitle && (
            <p
              style={{
                fontSize: '0.875rem',
                color: 'var(--color-text-muted)',
                fontWeight: 500,
              }}
            >
              {subtitle}
            </p>
          )}
        </div>

        {children}
      </div>

      {/* Footer Note */}
      <div
        className="font-mono"
        style={{
          marginTop: '1.5rem',
          fontSize: '0.7rem',
          color: 'var(--color-text-muted)',
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          textAlign: 'center',
        }}
      >
        {isMockMode
          ? 'SYSTEM // LOCAL MOCK AUTH MODE ACTIVE'
          : 'SYSTEM // PROTECTED WORKSPACE ACCESS'}
      </div>
    </div>
  );
}
