import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import {
  UserPlus,
  Compass,
  Building2,
  UserCheck,
  Eye,
  EyeOff,
  MailCheck,
  RefreshCw,
  CheckCircle2,
  Circle,
  ArrowLeft,
} from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { ROLE_HOME_PATHS } from '../../context/AuthContext';
import { getCountryByName } from '../../utils/countries';
import CountryFlag from '../../components/common/CountryFlag';
import CountrySelect from '../../components/common/CountrySelect';

const ACCOUNT_ROLES = [
  {
    value: 'tourist',
    label: 'Tourist',
    hint: 'Explore Sri Lanka, book hotels & hire guides',
    icon: Compass,
  },
  {
    value: 'hotel',
    label: 'Hotel Owner',
    hint: 'List your property & manage room bookings',
    icon: Building2,
  },
  {
    value: 'guide',
    label: 'Tour Guide',
    hint: 'Offer licensed guided tours across Sri Lanka',
    icon: UserCheck,
  },
];

const allowNumericOnlyKeyDown = (e) => {
  const allowedKeys = [
    'Backspace',
    'Delete',
    'Tab',
    'Escape',
    'Enter',
    'ArrowLeft',
    'ArrowRight',
    'Home',
    'End',
  ];
  if (allowedKeys.includes(e.key) || e.ctrlKey || e.metaKey) return;
  if (!/^\d$/.test(e.key)) {
    e.preventDefault();
  }
};

export default function Register() {
  const { register: registerUser, verifyEmail, resendVerification } = useAuth();
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState('tourist');
  const [selectedCountry, setSelectedCountry] = useState('Sri Lanka');
  const [showPassword, setShowPassword] = useState(false);

  // Step 2: Email Verification state
  const [verificationStep, setVerificationStep] = useState(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const countryConfig = getCountryByName(selectedCountry);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: 'onChange',
    defaultValues: {
      country: 'Sri Lanka',
      phone: '',
    },
  });

  const passwordValue = watch('password', '');

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleCountryChange = (nextCountry) => {
    setSelectedCountry(nextCountry);
    setValue('country', nextCountry, { shouldValidate: true });
    setValue('phone', '', { shouldValidate: false });
  };

  const handlePhoneInput = (e) => {
    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, countryConfig.maxDigits + 1);
    setValue('phone', digitsOnly, { shouldValidate: true });
  };

  const onSubmit = async (values) => {
    try {
      const res = await registerUser({
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        password: values.password,
        phone: values.phone,
        country: selectedCountry,
        role: selectedRole,
      });

      toast.success(res.message || 'Verification code sent to your email!');
      setVerificationStep({
        email: res.data?.email || values.email.trim(),
        role: res.data?.role || selectedRole,
      });
      setCooldown(60);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Registration failed');
    }
  };

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(verificationCode)) {
      toast.error('Enter the 6-digit numeric verification code.');
      return;
    }

    setVerifying(true);
    try {
      const verifiedUser = await verifyEmail({
        email: verificationStep.email,
        code: verificationCode,
      });
      toast.success('Email verified! Welcome to Ceylon Escape.');
      navigate(ROLE_HOME_PATHS[verifiedUser.role] || '/', { replace: true });
    } catch (err) {
      toast.error(err.friendlyMessage || 'Invalid or expired verification code');
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    if (!verificationStep?.email || cooldown > 0) return;
    setResending(true);
    try {
      const res = await resendVerification(verificationStep.email);
      toast.success(res.message || 'Verification code resent');
      setCooldown(60);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not resend code');
    } finally {
      setResending(false);
    }
  };

  const passwordRules = [
    { label: 'At least 8 characters', ok: passwordValue.length >= 8 },
    { label: 'Uppercase & lowercase letters', ok: /[a-z]/.test(passwordValue) && /[A-Z]/.test(passwordValue) },
    { label: 'At least 1 number', ok: /\d/.test(passwordValue) },
    { label: 'At least 1 special character', ok: /[^A-Za-z0-9]/.test(passwordValue) },
  ];

  if (verificationStep) {
    return (
      <div className="container-page py-12">
        <div className="mx-auto max-w-md rounded-3xl border border-sand-200 bg-white p-8 shadow-soft">
          <button
            type="button"
            onClick={() => {
              setVerificationStep(null);
              setVerificationCode('');
            }}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-600 hover:text-forest-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Edit Registration Details
          </button>

          <div className="mt-4 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-700 text-gold-300 shadow-sm">
              <MailCheck className="h-7 w-7" />
            </div>
            <h1 className="mt-4 text-2xl font-extrabold text-forest-800">
              Verify Your Email Address
            </h1>
            <p className="mt-2 text-sm text-forest-600">
              We sent a 6-digit Ceylon Escape verification code to{' '}
              <span className="font-bold text-forest-800">{verificationStep.email}</span>. Please
              check your inbox (and spam folder).
            </p>
          </div>

          <form onSubmit={handleVerifySubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-center text-xs font-bold uppercase tracking-wider text-forest-700">
                6-Digit Verification Code
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={verificationCode}
                onKeyDown={allowNumericOnlyKeyDown}
                onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                className="mt-2 w-full rounded-xl border border-sand-300 bg-ivory-100 py-3 text-center font-mono text-2xl font-extrabold tracking-[0.45em] text-forest-800 focus:border-teal-600 focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={verifying || verificationCode.length !== 6}
              className="btn-primary w-full"
            >
              {verifying ? 'Verifying...' : 'Verify & Activate Account'}
            </button>
          </form>

          <div className="mt-5 text-center">
            <button
              type="button"
              disabled={resending || cooldown > 0}
              onClick={handleResend}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:underline disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${resending ? 'animate-spin' : ''}`} />
              {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend Verification Code'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-10 sm:py-12">
      <div className="mx-auto max-w-xl rounded-3xl border border-sand-200 bg-white p-6 shadow-soft sm:p-8">
        <div className="text-center">
          <h1 className="text-2xl font-extrabold text-forest-800 sm:text-3xl">
            Join Ceylon Escape
          </h1>
          <p className="mt-1.5 text-sm text-forest-600">
            Choose your account type to get started on Sri Lanka’s tourism platform.
          </p>
        </div>

        {/* Role Selector */}
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {ACCOUNT_ROLES.map((item) => {
            const Icon = item.icon;
            const active = selectedRole === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setSelectedRole(item.value)}
                className={`rounded-2xl border p-3.5 text-left transition ${
                  active
                    ? 'border-forest-700 bg-forest-50 ring-2 ring-forest-700/20'
                    : 'border-sand-200 bg-ivory-100 hover:border-sand-300'
                }`}
              >
                <Icon className={`h-5 w-5 ${active ? 'text-forest-800' : 'text-teal-700'}`} />
                <p className="mt-2 text-sm font-bold text-forest-800">{item.label}</p>
                <p className="mt-0.5 text-[11px] leading-snug text-forest-600">{item.hint}</p>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
              Full Name <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              {...register('fullName', {
                required: 'Full name is required',
                minLength: { value: 2, message: 'Must be at least 2 characters' },
                maxLength: { value: 100, message: 'Cannot exceed 100 characters' },
                pattern: {
                  value: /^[A-Za-z\s.'-]+$/,
                  message: 'Use letters, spaces, periods, or hyphens only',
                },
              })}
              placeholder="Kasun Perera"
              className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm text-forest-800 focus:border-teal-600 focus:bg-white focus:outline-none"
            />
            {errors.fullName && (
              <p className="mt-1 text-xs font-medium text-red-600">{errors.fullName.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
              Email Address (Verification Code Sent Here) <span className="text-red-600">*</span>
            </label>
            <input
              type="email"
              {...register('email', {
                required: 'Email address is required',
                pattern: {
                  value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                  message: 'Enter a valid email address (e.g. name@gmail.com)',
                },
              })}
              placeholder="you@gmail.com"
              className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm text-forest-800 focus:border-teal-600 focus:bg-white focus:outline-none"
            />
            {errors.email && (
              <p className="mt-1 text-xs font-medium text-red-600">{errors.email.message}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
                Country <span className="text-red-600">*</span>
              </label>
              <input type="hidden" {...register('country', { required: 'Please select your country' })} />
              <CountrySelect value={selectedCountry} onChange={handleCountryChange} />
              {errors.country && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.country.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
                Phone Number (Digits Only) <span className="text-red-600">*</span>
              </label>
              <div className="mt-1.5 flex overflow-hidden rounded-xl border border-sand-300 bg-ivory-100 focus-within:border-teal-600 focus-within:bg-white">
                <span className="flex shrink-0 items-center gap-2 border-r border-sand-300 bg-sand-100 px-3 text-xs font-bold text-forest-800">
                  <CountryFlag code={countryConfig.code} />
                  <span>{countryConfig.dialCode}</span>
                </span>
                <input
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  onKeyDown={allowNumericOnlyKeyDown}
                  {...register('phone', {
                    required: 'Phone number is required',
                    pattern: {
                      value: /^\d+$/,
                      message: 'Only numeric digits (0-9) are allowed',
                    },
                    validate: (val) => {
                      const digits =
                        countryConfig.minDigits === countryConfig.maxDigits &&
                        val.length === countryConfig.maxDigits + 1 &&
                        val.startsWith('0')
                          ? val.slice(1)
                          : val;
                      if (
                        digits.length < countryConfig.minDigits ||
                        digits.length > countryConfig.maxDigits
                      ) {
                        const lenLabel =
                          countryConfig.minDigits === countryConfig.maxDigits
                            ? `${countryConfig.minDigits} digits`
                            : `${countryConfig.minDigits}-${countryConfig.maxDigits} digits`;
                        return `Enter ${lenLabel} for ${countryConfig.name} (e.g. ${countryConfig.example})`;
                      }
                      return true;
                    },
                  })}
                  onChange={handlePhoneInput}
                  placeholder={countryConfig.example}
                  className="w-full bg-transparent px-3 py-2.5 text-sm text-forest-800 focus:outline-none"
                />
              </div>
              {errors.phone && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.phone.message}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
                Password <span className="text-red-600">*</span>
              </label>
              <div className="relative mt-1.5">
                <input
                  type={showPassword ? 'text' : 'password'}
                  {...register('password', {
                    required: 'Password is required',
                    minLength: { value: 8, message: 'At least 8 characters' },
                    pattern: {
                      value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/,
                      message: 'Include upper, lower, number & symbol',
                    },
                    onChange: () => {
                      if (watch('confirmPassword')) trigger('confirmPassword');
                    },
                  })}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 pr-10 text-sm text-forest-800 focus:border-teal-600 focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-forest-500"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.password.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
                Confirm Password <span className="text-red-600">*</span>
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                {...register('confirmPassword', {
                  required: 'Please confirm your password',
                  validate: (val) => val === passwordValue || 'Passwords do not match',
                })}
                placeholder="••••••••"
                className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm text-forest-800 focus:border-teal-600 focus:bg-white focus:outline-none"
              />
              {errors.confirmPassword && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>
          </div>

          {/* Password strength indicators */}
          <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-ivory-100 p-3">
            {passwordRules.map((rule) => (
              <div
                key={rule.label}
                className={`flex items-center gap-1.5 text-[11px] font-medium ${
                  rule.ok ? 'text-teal-700' : 'text-forest-500'
                }`}
              >
                {rule.ok ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-teal-700" />
                ) : (
                  <Circle className="h-3.5 w-3.5 shrink-0 text-sand-400" />
                )}
                <span>{rule.label}</span>
              </div>
            ))}
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
            <UserPlus className="h-4 w-4" />
            {isSubmitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-forest-600">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-teal-700 hover:underline">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
}
