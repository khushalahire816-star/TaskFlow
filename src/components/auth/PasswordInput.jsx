import { useState } from 'react';

export default function PasswordInput({
  id,
  name,
  label,
  value,
  onChange,
  onBlur,
  placeholder = 'Enter password',
  error = '',
  disabled = false,
  autoComplete = 'current-password',
  hint = '',
}) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div>
      <label
        htmlFor={id}
        className="font-headline"
        style={{
          display: 'block',
          fontWeight: 800,
          fontSize: '0.8rem',
          textTransform: 'uppercase',
          marginBottom: '0.4rem',
          letterSpacing: '0.04em',
        }}
      >
        {label}
      </label>

      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        <input
          id={id}
          name={name}
          type={showPassword ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          className="bauhaus-input"
          style={{
            paddingRight: '3rem',
            borderColor: error ? 'var(--color-error)' : 'var(--color-outline)',
            opacity: disabled ? 0.7 : 1,
          }}
        />
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          disabled={disabled}
          aria-label={showPassword ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          style={{
            position: 'absolute',
            right: '0.5rem',
            background: 'none',
            border: 'none',
            cursor: disabled ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0.25rem',
            color: 'var(--color-text-muted)',
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '1.2rem' }}>
            {showPassword ? 'visibility_off' : 'visibility'}
          </span>
        </button>
      </div>

      {hint && !error && (
        <p
          id={`${id}-hint`}
          style={{
            marginTop: '0.35rem',
            fontSize: '0.75rem',
            color: 'var(--color-text-muted)',
            fontWeight: 500,
          }}
        >
          {hint}
        </p>
      )}

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          style={{
            marginTop: '0.35rem',
            fontSize: '0.75rem',
            color: 'var(--color-error)',
            fontWeight: 700,
          }}
        >
          {error}
        </p>
      )}
    </div>
  );
}
