import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Calendar, BedDouble, Users, CheckCircle2, Info } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { bookingService } from '../../services/bookingService';
import { formatUSD } from '../../utils/formatters';

const todayISO = () => new Date().toISOString().split('T')[0];
const tomorrowISO = () => new Date(Date.now() + 86400000).toISOString().split('T')[0];

export default function HotelBookingForm({ hotel, rooms = [], selectedRoomId, onSelectRoom }) {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [checkInDate, setCheckInDate] = useState(todayISO());
  const [checkOutDate, setCheckOutDate] = useState(tomorrowISO());
  const [roomId, setRoomId] = useState(selectedRoomId || rooms[0]?._id || '');
  const [roomsBooked, setRoomsBooked] = useState(1);
  const [guests, setGuests] = useState(2);
  const [specialRequests, setSpecialRequests] = useState('');
  const [availabilityMap, setAvailabilityMap] = useState({});
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (selectedRoomId) setRoomId(selectedRoomId);
  }, [selectedRoomId]);

  useEffect(() => {
    if (!roomId && rooms.length > 0) {
      setRoomId(rooms[0]._id);
    }
  }, [rooms, roomId]);

  useEffect(() => {
    if (!hotel?._id || !checkInDate || !checkOutDate) return;
    if (new Date(checkOutDate) <= new Date(checkInDate)) return;

    let active = true;
    setChecking(true);
    bookingService
      .checkHotelAvailability({
        hotelId: hotel._id,
        checkInDate,
        checkOutDate,
      })
      .then((res) => {
        if (!active) return;
        const map = {};
        (res?.availability || []).forEach((item) => {
          map[item.roomId] = item.availableRooms;
        });
        setAvailabilityMap(map);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, [hotel?._id, checkInDate, checkOutDate]);

  const selectedRoom = useMemo(
    () => rooms.find((r) => r._id === roomId) || rooms[0],
    [rooms, roomId]
  );

  const nights = useMemo(() => {
    const start = new Date(checkInDate);
    const end = new Date(checkOutDate);
    const diff = Math.round((end - start) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  }, [checkInDate, checkOutDate]);

  const totalPrice = selectedRoom ? selectedRoom.pricePerNight * nights * roomsBooked : 0;
  const availableForSelected =
    selectedRoom && availabilityMap[selectedRoom._id] !== undefined
      ? availabilityMap[selectedRoom._id]
      : selectedRoom?.totalRooms ?? 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast('Please sign in as a tourist to book a hotel');
      navigate('/login');
      return;
    }
    if (user?.role !== 'tourist') {
      toast.error('Only tourist accounts can submit hotel bookings.');
      return;
    }
    if (nights < 1) {
      toast.error('Check-out date must be after check-in date');
      return;
    }

    setSubmitting(true);
    try {
      const res = await bookingService.createHotelBooking({
        hotelId: hotel._id,
        roomId: selectedRoom._id,
        checkInDate,
        checkOutDate,
        guests: Number(guests),
        roomsBooked: Number(roomsBooked),
        specialRequests,
      });
      toast.success(res.message || 'Booking request submitted!');
      navigate('/tourist/bookings');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not complete reservation');
    } finally {
      setSubmitting(false);
    }
  };

  if (!rooms.length) {
    return (
      <div className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card">
        <p className="text-sm text-forest-600">
          This property currently has no bookable room types listed.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-sand-200 bg-white p-6 shadow-card"
    >
      <div className="border-b border-sand-100 pb-3">
        <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
          Reserve Your Stay
        </p>
        <p className="mt-1 text-2xl font-extrabold text-forest-800">
          {formatUSD(selectedRoom?.pricePerNight)}
          <span className="text-xs font-normal text-forest-500"> / night</span>
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="flex items-center gap-1 text-[11px] font-bold uppercase text-forest-600">
            <Calendar className="h-3.5 w-3.5 text-teal-700" />
            Check-In
          </label>
          <input
            type="date"
            min={todayISO()}
            value={checkInDate}
            onChange={(e) => setCheckInDate(e.target.value)}
            required
            className="mt-1 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3 py-2 text-xs font-semibold text-forest-800 focus:border-teal-600 focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label className="flex items-center gap-1 text-[11px] font-bold uppercase text-forest-600">
            <Calendar className="h-3.5 w-3.5 text-teal-700" />
            Check-Out
          </label>
          <input
            type="date"
            min={checkInDate || todayISO()}
            value={checkOutDate}
            onChange={(e) => setCheckOutDate(e.target.value)}
            required
            className="mt-1 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3 py-2 text-xs font-semibold text-forest-800 focus:border-teal-600 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="flex items-center gap-1 text-[11px] font-bold uppercase text-forest-600">
          <BedDouble className="h-3.5 w-3.5 text-teal-700" />
          Room Type
        </label>
        <select
          value={roomId}
          onChange={(e) => {
            setRoomId(e.target.value);
            if (onSelectRoom) onSelectRoom(e.target.value);
          }}
          className="mt-1 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3 py-2.5 text-sm font-medium text-forest-800 focus:border-teal-600 focus:bg-white focus:outline-none"
        >
          {rooms.map((r) => (
            <option key={r._id} value={r._id}>
              {r.roomType} ({formatUSD(r.pricePerNight)}/night)
            </option>
          ))}
        </select>
        <p className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-teal-700">
          <CheckCircle2 className="h-3.5 w-3.5" />
          {checking
            ? 'Checking live availability...'
            : `${availableForSelected} room(s) available for these dates`}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="flex items-center gap-1 text-[11px] font-bold uppercase text-forest-600">
            Rooms
          </label>
          <input
            type="number"
            min={1}
            max={Math.max(1, availableForSelected)}
            value={roomsBooked}
            onChange={(e) => setRoomsBooked(Number(e.target.value))}
            className="mt-1 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3 py-2 text-sm font-semibold focus:border-teal-600 focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label className="flex items-center gap-1 text-[11px] font-bold uppercase text-forest-600">
            <Users className="h-3.5 w-3.5 text-teal-700" />
            Guests
          </label>
          <input
            type="number"
            min={1}
            max={(selectedRoom?.maxGuests || 2) * roomsBooked}
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            className="mt-1 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3 py-2 text-sm font-semibold focus:border-teal-600 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-bold uppercase text-forest-600">
          Special Requests (Optional)
        </label>
        <textarea
          rows={2}
          value={specialRequests}
          onChange={(e) => setSpecialRequests(e.target.value)}
          placeholder="Early check-in, airport pickup, dietary notes..."
          className="mt-1 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3 py-2 text-xs focus:border-teal-600 focus:bg-white focus:outline-none"
        />
      </div>

      <div className="rounded-xl bg-ivory-200 p-3.5 text-sm">
        <div className="flex justify-between text-forest-600">
          <span>
            {nights} night(s) × {roomsBooked} room(s)
          </span>
          <span className="font-bold text-forest-800">{formatUSD(totalPrice)}</span>
        </div>
        <p className="mt-1.5 flex items-start gap-1.5 text-[11px] text-forest-500">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Pay at property or via verified gateway once integrated (booking starts as Unpaid).
        </p>
      </div>

      {isAuthenticated ? (
        <button
          type="submit"
          disabled={submitting || availableForSelected < 1 || nights < 1}
          className="btn-primary w-full"
        >
          {submitting
            ? 'Submitting Request...'
            : availableForSelected < 1
            ? 'Sold Out for Selected Dates'
            : 'Request Hotel Booking'}
        </button>
      ) : (
        <Link to="/login" className="btn-primary w-full text-center">
          Sign In to Book Stay
        </Link>
      )}
    </form>
  );
}
