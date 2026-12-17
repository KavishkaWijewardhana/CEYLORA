import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Edit3, ImagePlus, MapPin, Plus, Trash2 } from 'lucide-react';
import { destinationService } from '../../services/destinationService';
import { uploadService } from '../../services/uploadService';
import { DESTINATION_CATEGORIES, SRI_LANKA_PROVINCES } from '../../utils/constants';
import Loader from '../../components/common/Loader';
import LazyImage from '../../components/common/LazyImage';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';

export default function ManageDestinations() {
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [uploading, setUploading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm();

  const mainImageUrl = watch('mainImageUrl');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await destinationService.getAll({ limit: 50, sort: 'name_asc' });
      setDestinations(res.data?.items || []);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to load destinations');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    reset({
      name: '',
      province: 'Central',
      district: '',
      category: 'Cultural',
      shortSummary: '',
      description: '',
      mainImageUrl: '',
      lat: 7.2906,
      lng: 80.6337,
      bestTimeToVisit: 'December to April',
      attractionsText: '',
      activitiesText: '',
      tipsText: '',
      budget: '$35 - $60 / day',
      midRange: '$80 - $160 / day',
      luxury: '$220+ / day',
      isFeatured: false,
    });
    setModalOpen(true);
  };

  const openEdit = (d) => {
    setEditing(d);
    reset({
      name: d.name,
      province: d.province,
      district: d.district,
      category: d.category,
      shortSummary: d.shortSummary,
      description: d.description,
      mainImageUrl: d.mainImage?.url || '',
      lat: d.coordinates?.lat ?? 7.29,
      lng: d.coordinates?.lng ?? 80.63,
      bestTimeToVisit: d.bestTimeToVisit,
      attractionsText: (d.attractions || []).join(', '),
      activitiesText: (d.activities || []).join(', '),
      tipsText: (d.travelTips || []).join(', '),
      budget: d.estimatedExpense?.budget || '$35 - $60 / day',
      midRange: d.estimatedExpense?.midRange || '$80 - $160 / day',
      luxury: d.estimatedExpense?.luxury || '$220+ / day',
      isFeatured: Boolean(d.isFeatured),
    });
    setModalOpen(true);
  };

  const handleUploadImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await uploadService.uploadImage(file, 'destinations');
      setValue('mainImageUrl', uploaded.url);
      toast.success('Destination photo uploaded');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const splitList = (str) =>
    str
      ? str
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

  const onSubmit = async (values) => {
    const payload = {
      name: values.name,
      province: values.province,
      district: values.district,
      category: values.category,
      shortSummary: values.shortSummary,
      description: values.description,
      mainImage: { url: values.mainImageUrl, publicId: '' },
      coordinates: { lat: Number(values.lat), lng: Number(values.lng) },
      bestTimeToVisit: values.bestTimeToVisit,
      attractions: splitList(values.attractionsText),
      activities: splitList(values.activitiesText),
      travelTips: splitList(values.tipsText),
      estimatedExpense: {
        budget: values.budget,
        midRange: values.midRange,
        luxury: values.luxury,
      },
      isFeatured: Boolean(values.isFeatured),
    };

    try {
      if (editing) {
        await destinationService.update(editing._id, payload);
        toast.success('Destination updated');
      } else {
        await destinationService.create(payload);
        toast.success('Destination created');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not save destination');
    }
  };

  const handleDelete = async (id, name) => {
    try {
      await destinationService.remove(id);
      toast.success(`Deleted ${name}`);
      setDestinations((prev) => prev.filter((d) => d._id !== id));
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not delete destination');
    }
  };

  const provinceOptions = SRI_LANKA_PROVINCES.filter((p) => p !== 'All');
  const categoryOptions = DESTINATION_CATEGORIES.filter((c) => c !== 'All');

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold text-forest-800">Destination Management</h2>
          <p className="text-sm text-forest-600">
            Dynamically add, edit, or remove Sri Lankan travel destinations across all provinces.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Destination
        </button>
      </div>

      {loading ? (
        <Loader label="Loading destinations..." />
      ) : destinations.length ? (
        <div className="overflow-x-auto rounded-2xl border border-sand-200 bg-white shadow-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-sand-200 bg-ivory-100 text-xs uppercase tracking-wider text-forest-600">
              <tr>
                <th className="px-5 py-3.5">Destination</th>
                <th className="px-5 py-3.5">Province & District</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Rating</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-100">
              {destinations.map((d) => (
                <tr key={d._id} className="hover:bg-ivory-100/60">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <LazyImage
                        src={d.mainImage?.url}
                        alt={d.name}
                        maxWidth={160}
                        wrapperClassName="h-10 w-14 shrink-0 rounded-lg"
                        className="h-full w-full object-cover"
                      />
                      <div>
                        <p className="font-bold text-forest-800">{d.name}</p>
                        {d.isFeatured && (
                          <span className="rounded bg-gold-100 px-1.5 py-0.5 text-[10px] font-bold text-gold-700">
                            Featured
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-forest-700">
                    {d.province} · {d.district}
                  </td>
                  <td className="px-5 py-3.5 text-xs font-semibold text-teal-700">{d.category}</td>
                  <td className="px-5 py-3.5 text-xs text-forest-600">
                    {d.averageRating || 'New'} ({d.reviewCount})
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(d)}
                        className="rounded-lg p-1.5 text-forest-700 hover:bg-sand-100"
                        title="Edit Destination"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(d._id, d.name)}
                        className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                        title="Delete Destination"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState icon={MapPin} title="No destinations created yet" />
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'Add Sri Lankan Destination'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase text-forest-700">Name</label>
              <input
                type="text"
                {...register('name', { required: 'Name is required' })}
                className="mt-1 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3 py-2 text-sm"
              />
              {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-forest-700">Province</label>
              <select
                {...register('province', { required: true })}
                className="mt-1 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3 py-2 text-sm"
              >
                {provinceOptions.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-forest-700">District</label>
              <input
                type="text"
                {...register('district', { required: 'District is required' })}
                className="mt-1 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-forest-700">Category</label>
              <select
                {...register('category', { required: true })}
                className="mt-1 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3 py-2 text-sm"
              >
                {categoryOptions.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-forest-700">
              Short Summary
            </label>
            <input
              type="text"
              {...register('shortSummary', { required: 'Short summary is required' })}
              className="mt-1 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-forest-700">
              Full Description
            </label>
            <textarea
              rows={3}
              {...register('description', { required: 'Description is required' })}
              className="mt-1 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase text-forest-700">
              Main Destination Photo
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                {...register('mainImageUrl', { required: 'Image URL is required' })}
                placeholder="https://..."
                className="flex-1 rounded-xl border border-sand-300 bg-ivory-100 px-3 py-2 text-sm"
              />
              <label className="btn-secondary cursor-pointer text-xs">
                <ImagePlus className="h-4 w-4" />
                {uploading ? 'Uploading...' : 'Upload'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleUploadImage}
                  className="hidden"
                />
              </label>
            </div>
            {mainImageUrl && (
              <LazyImage
                src={mainImageUrl}
                alt="Preview"
                maxWidth={320}
                wrapperClassName="h-24 w-40 rounded-xl"
                className="h-full w-full object-cover"
              />
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-bold uppercase text-forest-700">Latitude</label>
              <input
                type="number"
                step="any"
                {...register('lat', { required: true })}
                className="mt-1 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-forest-700">Longitude</label>
              <input
                type="number"
                step="any"
                {...register('lng', { required: true })}
                className="mt-1 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-forest-700">
                Best Time to Visit
              </label>
              <input
                type="text"
                {...register('bestTimeToVisit', { required: true })}
                className="mt-1 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-forest-700">
              Attractions (comma-separated)
            </label>
            <input
              type="text"
              {...register('attractionsText')}
              className="mt-1 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-forest-700">
              Activities (comma-separated)
            </label>
            <input
              type="text"
              {...register('activitiesText')}
              className="mt-1 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-forest-700">
              Travel Tips (comma-separated)
            </label>
            <input
              type="text"
              {...register('tipsText')}
              className="mt-1 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3 py-2 text-sm"
            />
          </div>

          <label className="flex items-center gap-2 text-sm font-semibold text-forest-700">
            <input type="checkbox" {...register('isFeatured')} className="h-4 w-4" />
            Feature on Homepage
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting} className="btn-primary">
              {isSubmitting ? 'Saving...' : editing ? 'Save Changes' : 'Create Destination'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
