import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { validateLoginForm } from '../../utils/validation';
import AuthLayout from './AuthLayout';
import PasswordInput from './PasswordInput';
import AuthAlert from './AuthAlert';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isSubmitting } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState(
    location.state?.registeredMessage || ''
  );

  const redirectTo = location.state?.from?.pathname || '/';

  const handleFieldChange = (field, value) => {
    if (field === 'email') setEmail(value);
    if (field === 'password') setPassword(value);

    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (serverError) setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccessMessage('');

    const { isValid, errors } = validateLoginForm({ email, password });
    if (!isValid) {
      setFieldErrors(errors);
      return;
    }

    const result = await login({ email, password });
    if (result.success) {
      navigate(redirectTo, { replace: true });
    } else {
      setServerError(result.error);
    }
  };

  return (
    <AuthLayout
      tag="AUTH_GATE // 01"
      eyebrow="OPERATOR // SIGN IN"
      title="Access Workspace"
      subtitle="Authenticate to open your TaskBauhaus command center."
    >
      <AuthAlert type="success" message={successMessage} />
      <AuthAlert type="error" message={serverError} />

      <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div>
          <label
            htmlFor="login-email"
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
            Email Address
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => handleFieldChange('email', e.target.value)}
            placeholder="name@company.com"
            disabled={isSubmitting}
            autoComplete="email"
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
            className="bauhaus-input"
            style={{
              borderColor: fieldErrors.email ? 'var(--color-error)' : 'var(--color-outline)',
              opacity: isSubmitting ? 0.7 : 1,
            }}
          />
          {fieldErrors.email && (
            <p
              id="login-email-error"
              role="alert"
              style={{
                marginTop: '0.35rem',
                fontSize: '0.75rem',
                color: 'var(--color-error)',
                fontWeight: 700,
              }}
            >
              {fieldErrors.email}
            </p>
          )}
        </div>

        <PasswordInput
          id="login-password"
          name="password"
          label="Password"
          value={password}
          onChange={(e) => handleFieldChange('password', e.target.value)}
          placeholder="Enter your password"
          error={fieldErrors.password}
          disabled={isSubmitting}
          autoComplete="current-password"
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="bauhaus-btn bauhaus-btn-primary"
          style={{
            width: '100%',
            marginTop: '0.25rem',
            padding: '0.8rem 1.25rem',
            opacity: isSubmitting ? 0.75 : 1,
            cursor: isSubmitting ? 'wait' : 'pointer',
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '1.1rem' }}>
            {isSubmitting ? 'hourglass_top' : 'login'}
          </span>
          <span>{isSubmitting ? 'Authenticating...' : 'Login'}</span>
        </button>
      </form>

      <div
        style={{
          marginTop: '1.5rem',
          paddingTop: '1.25rem',
          borderTop: '2px solid var(--color-outline-variant)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.5rem',
          fontSize: '0.85rem',
        }}
      >
        <span style={{ color: 'var(--color-text-muted)', fontWeight: 500 }}>
          Need a workspace account?
        </span>
        <Link
          to="/register"
          className="font-headline"
          style={{
            fontWeight: 800,
            textTransform: 'uppercase',
            color: 'var(--color-tertiary)',
            textDecoration: 'none',
            letterSpacing: '0.04em',
            fontSize: '0.82rem',
          }}
        >
          Register Account →
        </Link>
      </div>
    </AuthLayout>
  );
}
