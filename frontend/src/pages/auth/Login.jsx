import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Compass, Eye, EyeOff, LogIn, MailCheck, RefreshCw } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { ROLE_HOME_PATHS } from '../../context/AuthContext';

export default function Login() {
  const { login, verifyEmail, resendVerification } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [pendingEmail, setPendingEmail] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [verifying, setVerifying] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (values) => {
    try {
      const loggedUser = await login(values);
      toast.success(`Welcome back, ${loggedUser.fullName}!`);
      const intended = location.state?.from?.pathname;
      const target = intended || ROLE_HOME_PATHS[loggedUser.role] || '/';
      navigate(target, { replace: true });
    } catch (err) {
      if (err.response?.data?.code === 'EMAIL_NOT_VERIFIED') {
        setPendingEmail(err.response?.data?.data?.email || values.email);
        toast.error(err.friendlyMessage || 'Please verify your email first.');
        return;
      }
      toast.error(err.friendlyMessage || 'Invalid credentials');
    }
  };

  const handleResend = async () => {
    try {
      const res = await resendVerification(pendingEmail);
      toast.success(res.message || 'Verification code resent');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not resend code');
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(verificationCode)) {
      toast.error('Enter the 6-digit verification code.');
      return;
    }
    setVerifying(true);
    try {
      const verifiedUser = await verifyEmail({ email: pendingEmail, code: verificationCode });
      toast.success('Email verified and signed in!');
      navigate(ROLE_HOME_PATHS[verifiedUser.role] || '/', { replace: true });
    } catch (err) {
      toast.error(err.friendlyMessage || 'Invalid or expired code');
    } finally {
      setVerifying(false);
    }
  };

  if (pendingEmail) {
    return (
      <div className="container-page py-14">
        <div className="mx-auto max-w-md rounded-3xl border border-sand-200 bg-white p-8 shadow-soft">
          <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-700 text-gold-300">
              <MailCheck className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-2xl font-extrabold text-forest-800">
              Email Verification Required
            </h1>
            <p className="mt-2 text-sm text-forest-600">
              Verify <span className="font-bold text-forest-800">{pendingEmail}</span> with your
              6-digit code to sign in.
            </p>
          </div>

          <form onSubmit={handleVerify} className="mt-6 space-y-4">
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="000000"
              className="w-full rounded-xl border border-sand-300 bg-ivory-100 py-3 text-center font-mono text-2xl font-extrabold tracking-[0.45em] text-forest-800 focus:border-teal-600 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={verifying || verificationCode.length !== 6}
              className="btn-primary w-full"
            >
              {verifying ? 'Verifying...' : 'Verify & Sign In'}
            </button>
          </form>

          <div className="mt-4 flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={handleResend}
              className="inline-flex items-center gap-1 font-bold text-teal-700 hover:underline"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Resend Code
            </button>
            <button
              type="button"
              onClick={() => setPendingEmail('')}
              className="font-semibold text-forest-600 hover:underline"
            >
              Back to Sign In
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-14">
      <div className="mx-auto max-w-md rounded-3xl border border-sand-200 bg-white p-8 shadow-soft">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-700 text-gold-300">
            <Compass className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-forest-800">Sign In to Ceylon Escape</h1>
          <p className="mt-1.5 text-sm text-forest-600">
            Access your traveler, hotel partner, guide, or admin workspace.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
              Email Address
            </label>
            <input
              type="email"
              {...register('email', {
                required: 'Email address is required',
                pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address' },
              })}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm text-forest-800 focus:border-teal-600 focus:bg-white focus:outline-none"
            />
            {errors.email && (
              <p className="mt-1 text-xs font-medium text-red-600">{errors.email.message}</p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-teal-700 hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative mt-1.5">
              <input
                type={showPassword ? 'text' : 'password'}
                {...register('password', { required: 'Password is required' })}
                placeholder="••••••••"
                className="w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 pr-10 text-sm text-forest-800 focus:border-teal-600 focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label="Toggle password visibility"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-forest-500 hover:text-forest-800"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs font-medium text-red-600">{errors.password.message}</p>
            )}
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
            <LogIn className="h-4 w-4" />
            {isSubmitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-forest-600">
          New to Ceylon Escape?{' '}
          <Link to="/register" className="font-bold text-teal-700 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
