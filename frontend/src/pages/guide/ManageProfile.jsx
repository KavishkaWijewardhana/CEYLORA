import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { UserCheck, ImagePlus, Save, AlertTriangle } from 'lucide-react';
import { guideService } from '../../services/guideService';
import { destinationService } from '../../services/destinationService';
import { uploadService } from '../../services/uploadService';
import { GUIDE_CATEGORIES, GUIDE_LANGUAGES } from '../../utils/constants';
import StatusBadge from '../../components/common/StatusBadge';
import LazyImage from '../../components/common/LazyImage';
import Loader from '../../components/common/Loader';

export default function ManageProfile() {
  const [guide, setGuide] = useState(null);
  const [destinations, setDestinations] = useState([]);
  const [selectedLanguages, setSelectedLanguages] = useState(['English']);
  const [selectedAreas, setSelectedAreas] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [profileImage, setProfileImage] = useState({ url: '', publicId: '' });
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      experienceYears: 3,
      dailyRate: 75,
      hourlyRate: 14,
    },
  });

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [guideRes, destRes] = await Promise.all([
          guideService.getMyProfile(),
          destinationService.getAll({ limit: 50, sort: 'name_asc', fields: 'summary' }),
        ]);
        if (!active) return;

        setDestinations(destRes.data?.items || []);
        const existing = guideRes?.guide;
        if (existing) {
          setGuide(existing);
          setSelectedLanguages(existing.languages || ['English']);
          setSelectedAreas((existing.areasCovered || []).map((a) => a._id || a));
          setSelectedCategories(existing.tourCategories || []);
          setProfileImage(existing.profileImage || { url: '', publicId: '' });
          reset({
            fullName: existing.fullName || '',
            bio: existing.bio || '',
            experienceYears: existing.experienceYears ?? 0,
            dailyRate: existing.pricing?.dailyRate ?? 75,
            hourlyRate: existing.pricing?.hourlyRate ?? 14,
            certificationsText: (existing.certifications || []).join(', '),
            servicesText: (existing.services || []).join(', '),
            imageUrl: existing.profileImage?.url || '',
          });
        }
      } catch (err) {
        toast.error(err.friendlyMessage || 'Could not load guide profile');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [reset]);

  const toggleItem = (setter, value) => {
    setter((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await uploadService.uploadImage(file, 'guides');
      setProfileImage(uploaded);
      toast.success('Profile portrait uploaded');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Upload failed. Check Cloudinary config or paste URL.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const onSubmit = async (values) => {
    if (!selectedLanguages.length) {
      toast.error('Select at least one spoken language');
      return;
    }
    if (!selectedAreas.length) {
      toast.error('Select at least one destination area you cover');
      return;
    }

    const finalImage = profileImage.url
      ? profileImage
      : values.imageUrl
      ? { url: values.imageUrl.trim(), publicId: '' }
      : { url: '', publicId: '' };

    const payload = {
      fullName: values.fullName,
      bio: values.bio,
      profileImage: finalImage,
      experienceYears: Number(values.experienceYears),
      languages: selectedLanguages,
      areasCovered: selectedAreas,
      tourCategories: selectedCategories,
      certifications: values.certificationsText
        ? values.certificationsText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
      services: values.servicesText
        ? values.servicesText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
      pricing: {
        dailyRate: Number(values.dailyRate),
        hourlyRate: Number(values.hourlyRate),
        currency: 'USD',
      },
    };

    try {
      const res = guide
        ? await guideService.updateProfile(payload)
        : await guideService.createProfile(payload);
      setGuide(res.data?.guide || guide);
      toast.success(res.message || 'Guide profile saved');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not save guide profile');
    }
  };

  if (loading) return <Loader label="Loading guide profile..." />;

  const languageChoices = GUIDE_LANGUAGES.filter((l) => l !== 'All');
  const categoryChoices = GUIDE_CATEGORIES.filter((c) => c !== 'All');

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-sand-200 bg-white p-6 shadow-card sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-50 text-forest-700">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-forest-800">
              {guide ? guide.fullName : 'Create Your Tour Guide Profile'}
            </h2>
            <p className="text-xs text-forest-500">
              Admin verification is required before tourists can discover and book your services.
            </p>
          </div>
        </div>
        <StatusBadge status={guide?.approvalStatus || 'pending'} />
      </div>

      {guide?.approvalStatus === 'rejected' && guide.rejectionReason && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-bold">Profile Rejected by Administrator</p>
            <p className="mt-0.5">{guide.rejectionReason}</p>
            <p className="mt-1 text-xs text-red-700">
              Update your profile details below and save to resubmit for review.
            </p>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-6 rounded-2xl border border-sand-200 bg-white p-6 shadow-card sm:p-8"
      >
        {/* Portrait */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <LazyImage
            src={
              profileImage.url ||
              'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=75'
            }
            alt="Guide portrait"
            maxWidth={256}
            wrapperClassName="h-20 w-20 shrink-0 rounded-2xl ring-2 ring-sand-200"
            className="h-full w-full object-cover"
          />
          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap gap-2">
              <label className="btn-secondary cursor-pointer text-xs">
                <ImagePlus className="h-4 w-4" />
                {uploading ? 'Uploading...' : 'Upload Portrait'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
            </div>
            <input
              type="url"
              {...register('imageUrl')}
              onChange={(e) => setProfileImage({ url: e.target.value, publicId: '' })}
              placeholder="Or paste portrait image URL (https://...)"
              className="w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2 text-xs focus:border-teal-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
              Professional Display Name
            </label>
            <input
              type="text"
              {...register('fullName', { required: 'Name is required' })}
              className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
            />
            {errors.fullName && (
              <p className="mt-1 text-xs text-red-600">{errors.fullName.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
              Years of Experience
            </label>
            <input
              type="number"
              {...register('experienceYears', { required: true, min: 0 })}
              className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
              Daily Rate (USD)
            </label>
            <input
              type="number"
              {...register('dailyRate', { required: true, min: 1 })}
              className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
              Hourly Rate (USD)
            </label>
            <input
              type="number"
              {...register('hourlyRate', { required: true, min: 1 })}
              className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
              Professional Biography
            </label>
            <textarea
              rows={4}
              {...register('bio', {
                required: 'Biography is required',
                minLength: { value: 20, message: 'Provide at least 20 characters' },
              })}
              placeholder="Describe your licensing, regional expertise, and tour style..."
              className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
            />
            {errors.bio && <p className="mt-1 text-xs text-red-600">{errors.bio.message}</p>}
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
              Qualifications & Certifications (comma-separated)
            </label>
            <input
              type="text"
              {...register('certificationsText')}
              placeholder="SLTDA National Guide License, Wilderness First Aid"
              className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
              Services Offered (comma-separated)
            </label>
            <input
              type="text"
              {...register('servicesText')}
              placeholder="Private Cultural Tours, Tea Country Walks, Wildlife Safaris"
              className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Languages */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
            Spoken Languages
          </label>
          <div className="mt-2 flex flex-wrap gap-2">
            {languageChoices.map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => toggleItem(setSelectedLanguages, lang)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  selectedLanguages.includes(lang)
                    ? 'bg-forest-700 text-white'
                    : 'border border-sand-300 bg-ivory-100 text-forest-700'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>

        {/* Categories */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
            Tour Categories
          </label>
          <div className="mt-2 flex flex-wrap gap-2">
            {categoryChoices.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => toggleItem(setSelectedCategories, cat)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  selectedCategories.includes(cat)
                    ? 'bg-teal-700 text-white'
                    : 'border border-sand-300 bg-ivory-100 text-forest-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Areas Covered */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
            Sri Lankan Destinations Covered ({selectedAreas.length} selected)
          </label>
          <div className="mt-2 grid max-h-48 gap-2 overflow-y-auto rounded-xl border border-sand-200 bg-ivory-100 p-3 sm:grid-cols-3">
            {destinations.map((dest) => {
              const checked = selectedAreas.includes(dest._id);
              return (
                <label
                  key={dest._id}
                  className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-xs font-medium text-forest-700 hover:bg-white"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleItem(setSelectedAreas, dest._id)}
                    className="h-3.5 w-3.5 rounded"
                  />
                  <span>{dest.name}</span>
                </label>
              );
            })}
          </div>
        </div>

        <button type="submit" disabled={isSubmitting} className="btn-primary">
          <Save className="h-4 w-4" />
          {isSubmitting
            ? 'Saving...'
            : guide
            ? 'Update Guide Profile'
            : 'Submit Profile for Approval'}
        </button>
      </form>
    </div>
  );
}
