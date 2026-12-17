import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { BedDouble, Edit3, Plus, Trash2, Users } from 'lucide-react';
import { roomService } from '../../services/roomService';
import { formatUSD } from '../../utils/formatters';
import Loader from '../../components/common/Loader';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';

export default function ManageRooms() {
  const [hotel, setHotel] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  const loadRooms = async () => {
    setLoading(true);
    try {
      const data = await roomService.getMyRooms();
      setHotel(data?.hotel || null);
      setRooms(data?.rooms || []);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not load rooms');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRooms();
  }, []);

  const openCreateModal = () => {
    setEditingRoom(null);
    reset({
      roomType: '',
      description: '',
      pricePerNight: 120,
      maxGuests: 2,
      totalRooms: 5,
      amenitiesText: 'King Bed, Air Conditioning, Free Wi-Fi, Breakfast Included',
      isAvailable: true,
    });
    setModalOpen(true);
  };

  const openEditModal = (room) => {
    setEditingRoom(room);
    reset({
      roomType: room.roomType,
      description: room.description || '',
      pricePerNight: room.pricePerNight,
      maxGuests: room.maxGuests,
      totalRooms: room.totalRooms,
      amenitiesText: (room.amenities || []).join(', '),
      isAvailable: room.isAvailable,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values) => {
    const payload = {
      roomType: values.roomType,
      description: values.description,
      pricePerNight: Number(values.pricePerNight),
      maxGuests: Number(values.maxGuests),
      totalRooms: Number(values.totalRooms),
      amenities: values.amenitiesText
        ? values.amenitiesText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
      isAvailable: Boolean(values.isAvailable),
    };

    try {
      if (editingRoom) {
        await roomService.updateRoom(editingRoom._id, payload);
        toast.success('Room updated');
      } else {
        await roomService.createRoom(payload);
        toast.success('Room type added');
      }
      setModalOpen(false);
      await loadRooms();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not save room');
    }
  };

  const handleDelete = async (roomId) => {
    try {
      await roomService.deleteRoom(roomId);
      toast.success('Room deleted');
      setRooms((prev) => prev.filter((r) => r._id !== roomId));
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not delete room');
    }
  };

  if (loading) return <Loader label="Loading room inventory..." />;

  if (!hotel) {
    return (
      <EmptyState
        icon={BedDouble}
        title="Create Your Hotel Profile First"
        description="Register your Sri Lankan property details under Manage Hotel before adding room inventory."
        action={
          <Link to="/hotel/manage" className="btn-primary">
            Create Hotel Profile
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold text-forest-800">Room Types & Inventory</h2>
          <p className="text-sm text-forest-600">
            Manage nightly rates, capacity, and room availability for {hotel.name}.
          </p>
        </div>
        <button type="button" onClick={openCreateModal} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Room Type
        </button>
      </div>

      {rooms.length ? (
        <div className="grid gap-5 md:grid-cols-2">
          {rooms.map((room) => (
            <div
              key={room._id}
              className="flex flex-col justify-between rounded-2xl border border-sand-200 bg-white p-6 shadow-card"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-lg font-bold text-forest-800">{room.roomType}</h3>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      room.isAvailable
                        ? 'bg-teal-50 text-teal-700'
                        : 'bg-sand-200 text-forest-600'
                    }`}
                  >
                    {room.isAvailable ? 'Available' : 'Paused'}
                  </span>
                </div>
                <p className="mt-2 text-sm text-forest-600">{room.description}</p>

                <div className="mt-4 flex flex-wrap gap-4 text-xs font-semibold text-forest-700">
                  <span className="flex items-center gap-1">
                    <Users className="h-4 w-4 text-teal-700" />
                    Max {room.maxGuests} guests
                  </span>
                  <span className="flex items-center gap-1">
                    <BedDouble className="h-4 w-4 text-teal-700" />
                    {room.totalRooms} rooms
                  </span>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-sand-100 pt-4">
                <p className="text-xl font-extrabold text-forest-800">
                  {formatUSD(room.pricePerNight)}
                  <span className="text-xs font-normal text-forest-500">/night</span>
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(room)}
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(room._id)}
                    className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={BedDouble}
          title="No room types added yet"
          description="Add your first room category so travelers can inspect prices and book once your hotel is approved."
          action={
            <button type="button" onClick={openCreateModal} className="btn-primary">
              Add First Room Type
            </button>
          }
        />
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingRoom ? 'Edit Room Type' : 'Add New Room Type'}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
              Room Type Name
            </label>
            <input
              type="text"
              {...register('roomType', { required: 'Room type is required' })}
              placeholder="e.g. Deluxe Sea View Suite"
              className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
            />
            {errors.roomType && (
              <p className="mt-1 text-xs text-red-600">{errors.roomType.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
              Description
            </label>
            <textarea
              rows={2}
              {...register('description')}
              className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
                Price / Night (USD)
              </label>
              <input
                type="number"
                step="1"
                {...register('pricePerNight', { required: true, min: 1 })}
                className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
                Max Guests
              </label>
              <input
                type="number"
                {...register('maxGuests', { required: true, min: 1 })}
                className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
                Total Rooms
              </label>
              <input
                type="number"
                {...register('totalRooms', { required: true, min: 1 })}
                className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
              Amenities (comma-separated)
            </label>
            <input
              type="text"
              {...register('amenitiesText')}
              className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
            />
          </div>

          <label className="flex items-center gap-2 text-sm font-medium text-forest-700">
            <input type="checkbox" {...register('isAvailable')} className="h-4 w-4 rounded" />
            Available for booking
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting} className="btn-primary">
              {isSubmitting ? 'Saving...' : editingRoom ? 'Save Changes' : 'Create Room'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
