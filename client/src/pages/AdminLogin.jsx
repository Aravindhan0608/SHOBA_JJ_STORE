import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, LockKeyhole, TriangleAlert } from 'lucide-react';
import Container from '../components/common/Container';
import { useAdminAuth } from '../context/AdminAuthContext';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validateLogin({ email, password }) {
  const errors = {};
  const trimmedEmail = email.trim();
  if (!trimmedEmail) {
    errors.email = 'Please enter your admin email address.';
  } else if (!EMAIL_RE.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Please enter your password.';
  }
  return errors;
}

const inputCls = (hasError) =>
  `mt-2 w-full min-h-[48px] rounded-xl border bg-white px-4 py-3 text-base text-[#181613] placeholder:text-[#8A8378] transition-colors focus:outline-none sm:text-sm ${
    hasError ? 'border-red-500 focus:border-red-500' : 'border-[#DDD5C4] focus:border-[#C9A244]'
  }`;

export default function AdminLogin() {
  const [values, setValues] = useState({ email: '', password: '' });
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const { login } = useAdminAuth();
  const navigate = useNavigate();

  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  const errors = validateLogin(values);
  const visibleError = (field) => (touched[field] ? errors[field] : undefined);

  const handleChange = (field) => (e) => {
    const nextValue = e.target.value;
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (serverError) setServerError('');
  };

  const handleBlur = (field) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    setTouched({ email: true, password: true });
    const currentErrors = validateLogin(values);
    if (Object.keys(currentErrors).length > 0) {
      if (currentErrors.email) emailRef.current?.focus();
      else if (currentErrors.password) passwordRef.current?.focus();
      return;
    }

    setSubmitting(true);
    setServerError('');

    try {
      await login({
        email: values.email.trim(),
        password: values.password,
      });
      setValues({ email: '', password: '' });
      setTouched({});
      navigate('/admin', { replace: true });
    } catch (err) {
      const message = err.response
        ? err.response.data?.message || 'Sign in failed. Please check your credentials and try again.'
        : err.isAxiosError
          ? 'Unable to reach the server right now. Please try again.'
          : err.message || 'Sign in failed. Please try again.';
      setServerError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="section-pad flex min-h-[calc(100dvh-14rem)] items-center bg-white">
      <Container>
        <div className="mx-auto max-w-md">
          <form
            onSubmit={handleSubmit}
            noValidate
            aria-labelledby="admin-login-heading"
            className="space-y-5 rounded-2xl border border-[#EAE4D7] bg-[#FAF8F3] p-6 shadow-[0_4px_20px_rgba(24,22,19,0.05)] sm:p-10"
          >
            <div>
              <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#E2D6B8] bg-white text-[#8C6A1D]">
                <LockKeyhole size={20} strokeWidth={1.7} />
              </span>
              <p className="eyebrow !text-[#8C6A1D]">Store Management</p>
              <h1 id="admin-login-heading" className="mt-2 font-display text-3xl font-semibold !text-[#181613] sm:text-4xl">
                Admin Sign In
              </h1>
              <p className="mt-2 text-sm text-[#5B564E]">
                Sign in with your administrator email and password.
              </p>
            </div>

            <div>
              <label htmlFor="admin-email" className="text-sm font-medium text-[#181613]">
                Email address <span aria-hidden="true" className="text-[#8C6A1D]">*</span>
              </label>
              <input
                ref={emailRef}
                id="admin-email"
                name="email"
                type="email"
                autoComplete="username"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                enterKeyHint="next"
                required
                placeholder="admin@example.com"
                value={values.email}
                onChange={handleChange('email')}
                onBlur={handleBlur('email')}
                aria-invalid={Boolean(visibleError('email'))}
                aria-describedby={visibleError('email') ? 'admin-email-error' : undefined}
                className={inputCls(visibleError('email'))}
              />
              {visibleError('email') && (
                <p id="admin-email-error" role="alert" className="mt-1.5 text-xs text-red-600">
                  {visibleError('email')}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="admin-password" className="text-sm font-medium text-[#181613]">
                Password <span aria-hidden="true" className="text-[#8C6A1D]">*</span>
              </label>
              <div className="relative">
                <input
                  ref={passwordRef}
                  id="admin-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  enterKeyHint="done"
                  required
                  placeholder="Enter your password"
                  value={values.password}
                  onChange={handleChange('password')}
                  onBlur={handleBlur('password')}
                  aria-invalid={Boolean(visibleError('password'))}
                  aria-describedby={visibleError('password') ? 'admin-password-error' : undefined}
                  className={`${inputCls(visibleError('password'))} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 mt-1 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-[#6B645A] transition-colors hover:text-[#181613]"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {visibleError('password') && (
                <p id="admin-password-error" role="alert" className="mt-1.5 text-xs text-red-600">
                  {visibleError('password')}
                </p>
              )}
            </div>

            {serverError && (
              <div
                role="alert"
                className="flex gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                <TriangleAlert size={18} className="mt-0.5 shrink-0 text-red-600" />
                <span>{serverError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#C9A244] px-7 py-3 text-sm font-semibold tracking-wide text-[#141311] transition-colors hover:bg-[#B89135] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <LockKeyhole size={16} />
                  Sign In
                </>
              )}
            </button>
          </form>
        </div>
      </Container>
    </section>
  );
}
