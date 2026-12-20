import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { validateRegisterForm } from '../../utils/validation';
import AuthLayout from './AuthLayout';
import PasswordInput from './PasswordInput';
import AuthAlert from './AuthAlert';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register, isSubmitting } = useAuth();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (serverError) setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccessMessage('');

    const { isValid, errors } = validateRegisterForm(formData);
    if (!isValid) {
      setFieldErrors(errors);
      return;
    }

    const result = await register(formData);
    if (result.success) {
      if (result.authenticated) {
        navigate('/', { replace: true });
      } else {
        setSuccessMessage(result.message);
        navigate('/login', {
          replace: true,
          state: { registeredMessage: result.message },
        });
      }
    } else {
      setServerError(result.error);
    }
  };

  return (
    <AuthLayout
      tag="AUTH_GATE // 02"
      eyebrow="OPERATOR // REGISTRATION"
      title="Create Account"
      subtitle="Register a new profile to access TaskBauhaus."
    >
      <AuthAlert type="success" message={successMessage} />
      <AuthAlert type="error" message={serverError} />

      <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
        <div>
          <label
            htmlFor="register-fullname"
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
            Full Name
          </label>
          <input
            id="register-fullname"
            name="fullName"
            type="text"
            value={formData.fullName}
            onChange={(e) => handleFieldChange('fullName', e.target.value)}
            placeholder="Walter Gropius"
            disabled={isSubmitting}
            autoComplete="name"
            aria-invalid={Boolean(fieldErrors.fullName)}
            aria-describedby={fieldErrors.fullName ? 'register-fullname-error' : undefined}
            className="bauhaus-input"
            style={{
              borderColor: fieldErrors.fullName ? 'var(--color-error)' : 'var(--color-outline)',
              opacity: isSubmitting ? 0.7 : 1,
            }}
          />
          {fieldErrors.fullName && (
            <p
              id="register-fullname-error"
              role="alert"
              style={{
                marginTop: '0.35rem',
                fontSize: '0.75rem',
                color: 'var(--color-error)',
                fontWeight: 700,
              }}
            >
              {fieldErrors.fullName}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-email"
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
            id="register-email"
            name="email"
            type="email"
            value={formData.email}
            onChange={(e) => handleFieldChange('email', e.target.value)}
            placeholder="name@company.com"
            disabled={isSubmitting}
            autoComplete="email"
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? 'register-email-error' : undefined}
            className="bauhaus-input"
            style={{
              borderColor: fieldErrors.email ? 'var(--color-error)' : 'var(--color-outline)',
              opacity: isSubmitting ? 0.7 : 1,
            }}
          />
          {fieldErrors.email && (
            <p
              id="register-email-error"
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
          id="register-password"
          name="password"
          label="Password"
          value={formData.password}
          onChange={(e) => handleFieldChange('password', e.target.value)}
          placeholder="Create a strong password"
          error={fieldErrors.password}
          disabled={isSubmitting}
          autoComplete="new-password"
          hint="Minimum 8 characters with uppercase, lowercase, and a number."
        />

        <PasswordInput
          id="register-confirm-password"
          name="confirmPassword"
          label="Confirm Password"
          value={formData.confirmPassword}
          onChange={(e) => handleFieldChange('confirmPassword', e.target.value)}
          placeholder="Re-enter your password"
          error={fieldErrors.confirmPassword}
          disabled={isSubmitting}
          autoComplete="new-password"
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="bauhaus-btn bauhaus-btn-accent"
          style={{
            width: '100%',
            marginTop: '0.25rem',
            padding: '0.8rem 1.25rem',
            opacity: isSubmitting ? 0.75 : 1,
            cursor: isSubmitting ? 'wait' : 'pointer',
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '1.1rem' }}>
            {isSubmitting ? 'hourglass_top' : 'person_add'}
          </span>
          <span>{isSubmitting ? 'Creating Account...' : 'Register'}</span>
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
          Already have an account?
        </span>
        <Link
          to="/login"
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
          Login Instead →
        </Link>
      </div>
    </AuthLayout>
  );
}
