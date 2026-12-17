import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Building2, ImagePlus, Plus, Save, Trash2, AlertTriangle } from 'lucide-react';
import { hotelService } from '../../services/hotelService';
import { destinationService } from '../../services/destinationService';
import { uploadService } from '../../services/uploadService';
import { HOTEL_FACILITIES } from '../../utils/constants';
import StatusBadge from '../../components/common/StatusBadge';
import LazyImage from '../../components/common/LazyImage';
import Loader from '../../components/common/Loader';

export default function ManageHotel() {
  const [hotel, setHotel] = useState(null);
  const [destinations, setDestinations] = useState([]);
  const [selectedFacilities, setSelectedFacilities] = useState([]);
  const [images, setImages] = useState([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      starCategory: 4,
      cancellationPolicy: 'Free cancellation up to 48 hours before check-in.',
    },
  });

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [hotelRes, destRes] = await Promise.all([
          hotelService.getMyHotel(),
          destinationService.getAll({ limit: 50, sort: 'name_asc', fields: 'summary' }),
        ]);
        if (!active) return;

        setDestinations(destRes.data?.items || []);
        const existing = hotelRes?.hotel;
        if (existing) {
          setHotel(existing);
          setSelectedFacilities(existing.facilities || []);
          setImages(existing.images || []);
          reset({
            name: existing.name || '',
            description: existing.description || '',
            address: existing.address || '',
            destination: existing.destination?._id || '',
            starCategory: existing.starCategory || 4,
            lat: existing.coordinates?.lat || '',
            lng: existing.coordinates?.lng || '',
            phone: existing.contactInfo?.phone || '',
            email: existing.contactInfo?.email || '',
            website: existing.contactInfo?.website || '',
            cancellationPolicy: existing.cancellationPolicy || '',
          });
        }
      } catch (err) {
        toast.error(err.friendlyMessage || 'Failed to load hotel data');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [reset]);

  const toggleFacility = (fac) => {
    setSelectedFacilities((prev) =>
      prev.includes(fac) ? prev.filter((item) => item !== fac) : [...prev, fac]
    );
  };

  const handleFileUpload = async (e) => {
    const files = e.target.files;
    if (!files?.length) return;
    setUploading(true);
    try {
      const uploaded = await uploadService.uploadImages(files, 'hotels');
      setImages((prev) => [...prev, ...uploaded]);
      toast.success(`${uploaded.length} photo(s) uploaded`);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Upload failed. Check Cloudinary config or add image URL.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAddImageUrl = () => {
    if (!imageUrlInput.trim()) return;
    setImages((prev) => [...prev, { url: imageUrlInput.trim(), publicId: '' }]);
    setImageUrlInput('');
  };

  const onSubmit = async (values) => {
    const payload = {
      name: values.name,
      description: values.description,
      address: values.address,
      destination: values.destination,
      starCategory: Number(values.starCategory),
      coordinates: {
        lat: Number(values.lat) || 0,
        lng: Number(values.lng) || 0,
      },
      contactInfo: {
        phone: values.phone || '',
        email: values.email || '',
        website: values.website || '',
      },
      cancellationPolicy: values.cancellationPolicy,
      facilities: selectedFacilities,
      images,
    };

    try {
      const res = hotel
        ? await hotelService.updateHotel(hotel._id, payload)
        : await hotelService.createHotel(payload);
      setHotel(res.data?.hotel || hotel);
      toast.success(res.message || 'Hotel saved successfully');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not save hotel profile');
    }
  };

  if (loading) return <Loader label="Loading your hotel profile..." />;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-sand-200 bg-white p-6 shadow-card sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-50 text-forest-700">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-forest-800">
              {hotel ? hotel.name : 'Register Your Hotel Listing'}
            </h2>
            <p className="text-xs text-forest-500">
              Listings become publicly visible only after administrator verification.
            </p>
          </div>
        </div>
        <StatusBadge status={hotel?.approvalStatus || 'pending'} />
      </div>

      {hotel?.approvalStatus === 'rejected' && hotel.rejectionReason && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-bold">Submission Rejected by Administrator</p>
            <p className="mt-0.5">{hotel.rejectionReason}</p>
            <p className="mt-1 text-xs text-red-700">
              Update the details below and save to automatically resubmit for review.
            </p>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-6 rounded-2xl border border-sand-200 bg-white p-6 shadow-card sm:p-8"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
              Hotel Name
            </label>
            <input
              type="text"
              {...register('name', { required: 'Hotel name is required' })}
              placeholder="e.g. Ella Mist Boutique Sanctuary"
              className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
            />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
              Sri Lankan Destination
            </label>
            <select
              {...register('destination', { required: 'Please select a destination' })}
              className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
            >
              <option value="">Select destination...</option>
              {destinations.map((dest) => (
                <option key={dest._id} value={dest._id}>
                  {dest.name} ({dest.province})
                </option>
              ))}
            </select>
            {errors.destination && (
              <p className="mt-1 text-xs text-red-600">{errors.destination.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
              Star Category
            </label>
            <select
              {...register('starCategory', { required: true })}
              className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
            >
              {[5, 4, 3, 2, 1].map((s) => (
                <option key={s} value={s}>
                  {s} Star Property
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
              Street Address
            </label>
            <input
              type="text"
              {...register('address', { required: 'Address is required' })}
              placeholder="18 Lighthouse Street, Galle Fort"
              className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
            />
            {errors.address && (
              <p className="mt-1 text-xs text-red-600">{errors.address.message}</p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
              Property Description
            </label>
            <textarea
              rows={4}
              {...register('description', {
                required: 'Description is required',
                minLength: { value: 20, message: 'Provide at least 20 characters' },
              })}
              placeholder="Describe the architecture, setting, dining, and guest experience..."
              className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
              Contact Phone
            </label>
            <input
              type="text"
              {...register('phone')}
              placeholder="+94 81 222 0000"
              className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
              Contact Email
            </label>
            <input
              type="email"
              {...register('email')}
              placeholder="reservations@hotel.lk"
              className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
              Latitude (Optional)
            </label>
            <input
              type="number"
              step="any"
              {...register('lat')}
              placeholder="7.2906"
              className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
              Longitude (Optional)
            </label>
            <input
              type="number"
              step="any"
              {...register('lng')}
              placeholder="80.6337"
              className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
              Cancellation Policy
            </label>
            <input
              type="text"
              {...register('cancellationPolicy')}
              className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Facilities */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
            Property Facilities
          </label>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {HOTEL_FACILITIES.map((fac) => {
              const active = selectedFacilities.includes(fac);
              return (
                <button
                  key={fac}
                  type="button"
                  onClick={() => toggleFacility(fac)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-forest-700 text-white'
                      : 'border border-sand-300 bg-ivory-100 text-forest-700 hover:bg-sand-100'
                  }`}
                >
                  {fac}
                </button>
              );
            })}
          </div>
        </div>

        {/* Hotel Images */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
            Hotel Photographs
          </label>
          <div className="mt-2.5 flex flex-col gap-3 sm:flex-row">
            <label className="btn-secondary cursor-pointer">
              <ImagePlus className="h-4 w-4" />
              {uploading ? 'Uploading to Cloudinary...' : 'Upload Photos'}
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>

            <div className="flex flex-1 gap-2">
              <input
                type="url"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder="Or paste an image URL (https://...)"
                className="flex-1 rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
              />
              <button type="button" onClick={handleAddImageUrl} className="btn-secondary text-xs">
                <Plus className="h-4 w-4" />
                Add URL
              </button>
            </div>
          </div>

          {images.length > 0 && (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {images.map((img, idx) => (
                <div key={idx} className="group relative overflow-hidden rounded-xl border border-sand-200">
                  <LazyImage
                    src={img.url}
                    alt={`Hotel ${idx + 1}`}
                    maxWidth={400}
                    wrapperClassName="h-28 w-full"
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label="Remove photo"
                    className="absolute right-1.5 top-1.5 rounded-lg bg-forest-900/80 p-1.5 text-white opacity-90 hover:bg-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <button type="submit" disabled={isSubmitting} className="btn-primary">
          <Save className="h-4 w-4" />
          {isSubmitting
            ? 'Saving...'
            : hotel
            ? 'Update Hotel Profile'
            : 'Submit Hotel for Approval'}
        </button>
      </form>
    </div>
  );
}
