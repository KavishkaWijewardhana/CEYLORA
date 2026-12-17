import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Calendar, Users, Clock, MapPin, Info } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { bookingService } from '../../services/bookingService';
import { formatUSD } from '../../utils/formatters';

const todayISO = () => new Date().toISOString().split('T')[0];

export default function GuideBookingForm({ guide }) {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const areas = guide?.areasCovered || [];
  const [destinationId, setDestinationId] = useState(areas[0]?._id || '');
  const [tourDate, setTourDate] = useState(todayISO());
  const [durationType, setDurationType] = useState('daily');
  const [durationValue, setDurationValue] = useState(1);
  const [numberOfTourists, setNumberOfTourists] = useState(2);
  const [tourPackage, setTourPackage] = useState(
    guide?.tourCategories?.[0] || 'Private Custom Sri Lanka Tour'
  );
  const [specialRequirements, setSpecialRequirements] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const estimatedTotal = useMemo(() => {
    const unit =
      durationType === 'hourly'
        ? guide?.pricing?.hourlyRate || 0
        : guide?.pricing?.dailyRate || 0;
    return unit * Number(durationValue || 1);
  }, [durationType, durationValue, guide]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast('Please sign in as a tourist to hire a tour guide');
      navigate('/login');
      return;
    }
    if (user?.role !== 'tourist') {
      toast.error('Only tourist accounts can request guide bookings.');
      return;
    }
    if (!destinationId) {
      toast.error('Please select a destination');
      return;
    }

    setSubmitting(true);
    try {
      const res = await bookingService.createGuideBooking({
        guideId: guide._id,
        destinationId,
        tourDate,
        durationType,
        durationValue: Number(durationValue),
        numberOfTourists: Number(numberOfTourists),
        tourPackage,
        specialRequirements,
      });
      toast.success(res.message || 'Tour guide request submitted!');
      navigate('/tourist/bookings');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not submit guide request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-sand-200 bg-white p-6 shadow-card"
    >
      <div className="border-b border-sand-100 pb-3">
        <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
          Hire {guide?.fullName}
        </p>
        <div className="mt-1 flex items-baseline justify-between">
          <span className="text-2xl font-extrabold text-forest-800">
            {formatUSD(guide?.pricing?.dailyRate)}
            <span className="text-xs font-normal text-forest-500">/day</span>
          </span>
          <span className="text-xs font-semibold text-forest-600">
            {formatUSD(guide?.pricing?.hourlyRate)}/hr
          </span>
        </div>
      </div>

      <div>
        <label className="flex items-center gap-1 text-[11px] font-bold uppercase text-forest-600">
          <MapPin className="h-3.5 w-3.5 text-teal-700" />
          Destination
        </label>
        <select
          value={destinationId}
          onChange={(e) => setDestinationId(e.target.value)}
          required
          className="mt-1 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3 py-2 text-sm font-medium focus:border-teal-600 focus:bg-white focus:outline-none"
        >
          {areas.map((dest) => (
            <option key={dest._id} value={dest._id}>
              {dest.name} ({dest.province})
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="flex items-center gap-1 text-[11px] font-bold uppercase text-forest-600">
            <Calendar className="h-3.5 w-3.5 text-teal-700" />
            Tour Date
          </label>
          <input
            type="date"
            min={todayISO()}
            value={tourDate}
            onChange={(e) => setTourDate(e.target.value)}
            required
            className="mt-1 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3 py-2 text-xs font-semibold focus:border-teal-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="flex items-center gap-1 text-[11px] font-bold uppercase text-forest-600">
            <Users className="h-3.5 w-3.5 text-teal-700" />
            Tourists
          </label>
          <input
            type="number"
            min={1}
            max={25}
            value={numberOfTourists}
            onChange={(e) => setNumberOfTourists(Number(e.target.value))}
            className="mt-1 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3 py-2 text-sm font-semibold focus:border-teal-600 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="flex items-center gap-1 text-[11px] font-bold uppercase text-forest-600">
            <Clock className="h-3.5 w-3.5 text-teal-700" />
            Duration Type
          </label>
          <select
            value={durationType}
            onChange={(e) => setDurationType(e.target.value)}
            className="mt-1 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3 py-2 text-xs font-semibold focus:border-teal-600 focus:bg-white focus:outline-none"
          >
            <option value="daily">Full Day(s)</option>
            <option value="hourly">Hourly</option>
            <option value="multi_day">Multi-Day</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase text-forest-600">
            {durationType === 'hourly' ? 'Hours' : 'Days'}
          </label>
          <input
            type="number"
            min={1}
            max={30}
            value={durationValue}
            onChange={(e) => setDurationValue(Number(e.target.value))}
            className="mt-1 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3 py-2 text-sm font-semibold focus:border-teal-600 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-bold uppercase text-forest-600">
          Tour Package / Focus
        </label>
        <input
          type="text"
          required
          value={tourPackage}
          onChange={(e) => setTourPackage(e.target.value)}
          className="mt-1 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3 py-2 text-xs font-medium focus:border-teal-600 focus:bg-white focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-[11px] font-bold uppercase text-forest-600">
          Special Requirements (Optional)
        </label>
        <textarea
          rows={2}
          value={specialRequirements}
          onChange={(e) => setSpecialRequirements(e.target.value)}
          placeholder="Vehicle preference, language focus, sunrise start..."
          className="mt-1 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3 py-2 text-xs focus:border-teal-600 focus:bg-white focus:outline-none"
        />
      </div>

      <div className="rounded-xl bg-ivory-200 p-3.5 text-sm">
        <div className="flex justify-between text-forest-600">
          <span>Estimated Tour Total</span>
          <span className="font-extrabold text-forest-800">{formatUSD(estimatedTotal)}</span>
        </div>
        <p className="mt-1 flex items-start gap-1.5 text-[11px] text-forest-500">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Guide confirms availability before payment is settled.
        </p>
      </div>

      {isAuthenticated ? (
        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting ? 'Sending Request...' : 'Request Tour Guide'}
        </button>
      ) : (
        <Link to="/login" className="btn-primary w-full text-center">
          Sign In to Hire Guide
        </Link>
      )}
    </form>
  );
}
