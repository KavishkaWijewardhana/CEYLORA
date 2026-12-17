import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Save } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { getCountryByName, parseStoredPhone } from '../../utils/countries';
import CountryFlag from '../common/CountryFlag';
import CountrySelect from '../common/CountrySelect';

export default function AccountProfileForm() {
  const { user, updateProfile } = useAuth();
  const [selectedCountry, setSelectedCountry] = useState('Sri Lanka');
  const countryConfig = getCountryByName(selectedCountry);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({ mode: 'onChange' });

  useEffect(() => {
    if (user) {
      const parsed = parseStoredPhone(user.phone, user.country || 'Sri Lanka');
      setSelectedCountry(parsed.countryName);
      reset({
        fullName: user.fullName || '',
        phone: parsed.localDigits,
        country: parsed.countryName,
        bio: user.bio || '',
      });
    }
  }, [user, reset]);

  const handleCountryChange = (next) => {
    setSelectedCountry(next);
    setValue('country', next, { shouldValidate: true });
    setValue('phone', '', { shouldValidate: false });
  };

  const onSubmit = async (values) => {
    try {
      const res = await updateProfile({
        fullName: values.fullName.trim(),
        country: selectedCountry,
        phone: values.phone,
        bio: values.bio,
      });
      toast.success(res.message || 'Profile updated successfully');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not update profile');
    }
  };

  return (
    <div className="max-w-2xl rounded-2xl border border-sand-200 bg-white p-6 shadow-card sm:p-8">
      <div className="flex items-center justify-between border-b border-sand-100 pb-4">
        <div>
          <h2 className="text-xl font-extrabold text-forest-800">Account Profile</h2>
          <p className="text-xs text-forest-500">
            Signed in as <span className="font-semibold">{user?.email}</span> · Role:{' '}
            <span className="capitalize font-semibold text-teal-700">{user?.role}</span>
          </p>
        </div>
        <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold capitalize text-teal-700">
          {user?.accountStatus || 'active'}
        </span>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
            Full Name
          </label>
          <input
            type="text"
            {...register('fullName', {
              required: 'Full name is required',
              minLength: { value: 2, message: 'Minimum 2 characters' },
              pattern: {
                value: /^[A-Za-z\s.'-]+$/,
                message: 'Use letters, spaces, periods, or hyphens only',
              },
            })}
            className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm text-forest-800 focus:border-teal-600 focus:bg-white focus:outline-none"
          />
          {errors.fullName && (
            <p className="mt-1 text-xs text-red-600">{errors.fullName.message}</p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
              Country
            </label>
            <input type="hidden" {...register('country')} />
            <CountrySelect value={selectedCountry} onChange={handleCountryChange} />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
              Phone Number (Digits Only)
            </label>
            <div className="mt-1.5 flex overflow-hidden rounded-xl border border-sand-300 bg-ivory-100 focus-within:border-teal-600 focus-within:bg-white">
              <span className="flex shrink-0 items-center gap-2 border-r border-sand-300 bg-sand-100 px-3 text-xs font-bold text-forest-800">
                <CountryFlag code={countryConfig.code} />
                <span>{countryConfig.dialCode}</span>
              </span>
              <input
                type="tel"
                inputMode="numeric"
                {...register('phone', {
                  validate: (val) => {
                    if (!val) return true;
                    if (!/^\d+$/.test(val)) return 'Only numeric digits allowed';
                    if (val.length < countryConfig.minDigits || val.length > countryConfig.maxDigits) {
                      return `Enter ${countryConfig.minDigits} digits for ${countryConfig.name}`;
                    }
                    return true;
                  },
                })}
                onChange={(e) =>
                  setValue('phone', e.target.value.replace(/\D/g, '').slice(0, countryConfig.maxDigits), {
                    shouldValidate: true,
                  })
                }
                placeholder={countryConfig.example}
                className="w-full bg-transparent px-3 py-2.5 text-sm text-forest-800 focus:outline-none"
              />
            </div>
            {errors.phone && (
              <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
            Short Bio
          </label>
          <textarea
            rows={4}
            {...register('bio', {
              maxLength: { value: 500, message: 'Maximum 500 characters' },
            })}
            placeholder="Share a short note about your travel preferences or hospitality story..."
            className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm text-forest-800 focus:border-teal-600 focus:bg-white focus:outline-none"
          />
          {errors.bio && <p className="mt-1 text-xs text-red-600">{errors.bio.message}</p>}
        </div>

        <button type="submit" disabled={isSubmitting} className="btn-primary">
          <Save className="h-4 w-4" />
          {isSubmitting ? 'Saving Changes...' : 'Save Profile'}
        </button>
      </form>
    </div>
  );
}
