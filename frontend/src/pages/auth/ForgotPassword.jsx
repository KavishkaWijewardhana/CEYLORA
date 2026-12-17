import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { KeyRound, ArrowLeft } from 'lucide-react';
import { authService } from '../../services/authService';
import useAuth from '../../hooks/useAuth';
import { ROLE_HOME_PATHS } from '../../context/AuthContext';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [step, setStep] = useState('request');
  const [devTokenNotice, setDevTokenNotice] = useState('');

  const requestForm = useForm();
  const resetForm = useForm();

  const handleRequestToken = async (values) => {
    try {
      const res = await authService.forgotPassword(values.email);
      toast.success(res.message || 'Reset request processed');
      if (res.data?.devResetToken) {
        setDevTokenNotice(res.data.devResetToken);
        resetForm.setValue('token', res.data.devResetToken);
      }
      setStep('reset');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not process reset request');
    }
  };

  const handleResetPassword = async (values) => {
    try {
      const res = await authService.resetPassword({
        token: values.token,
        password: values.password,
      });
      if (res.data?.token) {
        localStorage.setItem('ceylon_escape_token', res.data.token);
      }
      const user = await refreshUser();
      toast.success(res.message || 'Password reset complete!');
      navigate(ROLE_HOME_PATHS[user?.role] || '/login', { replace: true });
    } catch (err) {
      toast.error(err.friendlyMessage || 'Invalid or expired reset token');
    }
  };

  return (
    <div className="container-page py-14">
      <div className="mx-auto max-w-md rounded-3xl border border-sand-200 bg-white p-8 shadow-soft">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-600 hover:text-forest-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Sign In
        </Link>

        <div className="mt-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-50 text-forest-700">
            <KeyRound className="h-6 w-6" />
          </div>
          <h1 className="mt-3 text-2xl font-extrabold text-forest-800">
            {step === 'request' ? 'Forgot Password' : 'Reset Your Password'}
          </h1>
          <p className="mt-1.5 text-sm text-forest-600">
            {step === 'request'
              ? 'Enter your account email to generate a secure password reset token.'
              : 'Enter the reset token and choose your new password.'}
          </p>
        </div>

        {devTokenNotice && step === 'reset' && (
          <div className="mt-4 rounded-xl border border-gold-300 bg-gold-100/70 p-3 text-xs text-forest-800">
            <span className="font-bold">Development Reset Token:</span>{' '}
            <code className="break-all font-mono">{devTokenNotice}</code>
          </div>
        )}

        {step === 'request' ? (
          <form onSubmit={requestForm.handleSubmit(handleRequestToken)} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
                Account Email
              </label>
              <input
                type="email"
                {...requestForm.register('email', { required: 'Email is required' })}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm text-forest-800 focus:border-teal-600 focus:bg-white focus:outline-none"
              />
              {requestForm.formState.errors.email && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {requestForm.formState.errors.email.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={requestForm.formState.isSubmitting}
              className="btn-primary w-full"
            >
              {requestForm.formState.isSubmitting ? 'Generating...' : 'Send Reset Token'}
            </button>
          </form>
        ) : (
          <form onSubmit={resetForm.handleSubmit(handleResetPassword)} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
                Reset Token
              </label>
              <input
                type="text"
                {...resetForm.register('token', { required: 'Reset token is required' })}
                className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm text-forest-800 focus:border-teal-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
                New Password
              </label>
              <input
                type="password"
                {...resetForm.register('password', {
                  required: 'New password is required',
                  minLength: { value: 6, message: 'At least 6 characters' },
                })}
                placeholder="••••••••"
                className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm text-forest-800 focus:border-teal-600 focus:bg-white focus:outline-none"
              />
              {resetForm.formState.errors.password && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {resetForm.formState.errors.password.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={resetForm.formState.isSubmitting}
              className="btn-primary w-full"
            >
              {resetForm.formState.isSubmitting ? 'Updating...' : 'Reset Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
