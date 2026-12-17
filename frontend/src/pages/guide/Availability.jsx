import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CalendarClock, Plus, Trash2, Save } from 'lucide-react';
import { guideService } from '../../services/guideService';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';

export default function Availability() {
  const [guide, setGuide] = useState(null);
  const [isAvailable, setIsAvailable] = useState(true);
  const [blockedDates, setBlockedDates] = useState([]);
  const [dateInput, setDateInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    guideService
      .getMyProfile()
      .then((res) => {
        if (!active) return;
        const g = res?.guide;
        if (g) {
          setGuide(g);
          setIsAvailable(Boolean(g.isAvailable));
          setBlockedDates(
            (g.unavailableDates || []).map((d) => new Date(d).toISOString().split('T')[0])
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const addBlockedDate = () => {
    if (!dateInput) return;
    if (!blockedDates.includes(dateInput)) {
      setBlockedDates((prev) => [...prev, dateInput].sort());
    }
    setDateInput('');
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await guideService.updateProfile({
        isAvailable,
        unavailableDates: blockedDates,
      });
      toast.success('Availability schedule updated');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not update availability');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader label="Loading availability schedule..." />;

  if (!guide) {
    return (
      <EmptyState
        icon={CalendarClock}
        title="Create Your Guide Profile First"
        description="Set up your professional tour guide profile before configuring unavailable dates."
        action={
          <Link to="/guide/manage-profile" className="btn-primary">
            Create Guide Profile
          </Link>
        }
      />
    );
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card">
        <h2 className="text-xl font-extrabold text-forest-800">Availability Settings</h2>
        <p className="mt-1 text-sm text-forest-600">
          Control whether you are currently accepting bookings and mark specific unavailable dates.
        </p>

        <div className="mt-6 flex items-center justify-between rounded-xl border border-sand-200 bg-ivory-100 p-4">
          <div>
            <p className="text-sm font-bold text-forest-800">Accepting New Tour Requests</p>
            <p className="text-xs text-forest-600">
              Pause this toggle if you are temporarily off-season.
            </p>
          </div>
          <input
            type="checkbox"
            checked={isAvailable}
            onChange={(e) => setIsAvailable(e.target.checked)}
            className="h-5 w-5 accent-forest-700"
          />
        </div>

        <div className="mt-6">
          <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
            Block Specific Unavailable Dates
          </label>
          <div className="mt-2 flex gap-2">
            <input
              type="date"
              value={dateInput}
              onChange={(e) => setDateInput(e.target.value)}
              className="flex-1 rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
            />
            <button type="button" onClick={addBlockedDate} className="btn-secondary text-xs">
              <Plus className="h-4 w-4" />
              Add Date
            </button>
          </div>

          {blockedDates.length > 0 ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {blockedDates.map((d) => (
                <span
                  key={d}
                  className="inline-flex items-center gap-2 rounded-xl border border-sand-300 bg-ivory-100 px-3 py-1.5 text-xs font-semibold text-forest-800"
                >
                  {d}
                  <button
                    type="button"
                    onClick={() => setBlockedDates((prev) => prev.filter((x) => x !== d))}
                    className="text-forest-500 hover:text-red-600"
                    aria-label={`Remove ${d}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-xs text-forest-500">No blocked dates scheduled.</p>
          )}
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="btn-primary mt-6"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Availability'}
        </button>
      </div>
    </div>
  );
}
