export default function AuthAlert({ type = 'error', message }) {
  if (!message) return null;

  const isError = type === 'error';

  return (
    <div
      role="alert"
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '0.6rem',
        padding: '0.75rem 1rem',
        border: '2px solid var(--color-outline)',
        boxShadow: 'var(--shadow-2)',
        backgroundColor: isError ? 'var(--color-error-container)' : 'var(--color-primary-container)',
        color: isError ? 'var(--color-error)' : 'var(--on-primary-container)',
        fontSize: '0.82rem',
        fontWeight: 700,
        marginBottom: '1.25rem',
      }}
    >
      <span className="material-symbols-outlined" style={{ fontSize: '1.1rem', flexShrink: 0, marginTop: '1px' }}>
        {isError ? 'error' : 'check_circle'}
      </span>
      <span style={{ lineHeight: 1.4 }}>{message}</span>
    </div>
  );
}
