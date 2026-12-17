import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, MapPin, ArrowRight } from 'lucide-react';
import { destinationService } from '../../services/destinationService';
import { PROVINCE_DESCRIPTIONS } from '../../utils/constants';
import DestinationCard from '../../components/destinations/DestinationCard';
import { CardSkeleton } from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';

export default function Explore() {
  const [destinations, setDestinations] = useState([]);
  const [selectedProvince, setSelectedProvince] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const fetchAll = async () => {
      setLoading(true);
      try {
        const res = await destinationService.getAll({
          limit: 50,
          province: selectedProvince === 'All' ? undefined : selectedProvince,
        });
        if (!active) return;
        setDestinations(res.data?.items || []);
        setError('');
      } catch (err) {
        if (!active) return;
        setError(err.friendlyMessage || 'Failed to load Sri Lanka regional guide');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchAll();
    return () => {
      active = false;
    };
  }, [selectedProvince]);

  const provinces = ['All', ...Object.keys(PROVINCE_DESCRIPTIONS)];

  return (
    <div className="pb-16">
      <section className="bg-forest-800 py-14 text-white">
        <div className="container-page">
          <span className="inline-flex items-center gap-2 rounded-full bg-forest-700 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-gold-300">
            <Compass className="h-3.5 w-3.5" />
            9 Provinces · One Island
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Explore Sri Lanka by Region
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-sand-200 sm:text-base">
            Every corner of Sri Lanka carries its own rhythm—ancient stupas in the North Central
            plains, mist-draped tea valleys in Uva and Central Province, golden southern surf bays,
            and vibrant Tamil heritage in Jaffna.
          </p>
        </div>
      </section>

      <section className="container-page mt-8">
        <div className="flex flex-wrap gap-2">
          {provinces.map((prov) => (
            <button
              key={prov}
              type="button"
              onClick={() => setSelectedProvince(prov)}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                selectedProvince === prov
                  ? 'bg-forest-700 text-white shadow-sm'
                  : 'border border-sand-300 bg-white text-forest-700 hover:bg-sand-100'
              }`}
            >
              {prov === 'All' ? 'All Provinces' : `${prov} Province`}
            </button>
          ))}
        </div>

        {selectedProvince !== 'All' && (
          <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-sand-200 bg-white p-6 shadow-card sm:flex-row sm:items-center">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-700">
                <MapPin className="h-3.5 w-3.5" />
                {selectedProvince} Province Overview
              </p>
              <p className="mt-1.5 text-sm text-forest-700">
                {PROVINCE_DESCRIPTIONS[selectedProvince]}
              </p>
            </div>
            <Link
              to={`/hotels?province=${encodeURIComponent(selectedProvince)}`}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-teal-600"
            >
              Find Hotels Here
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

        <div className="mt-8">
          {loading ? (
            <CardSkeleton count={6} />
          ) : error ? (
            <EmptyState title="Unable to load destinations" description={error} />
          ) : destinations.length ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {destinations.map((dest) => (
                <DestinationCard key={dest._id} destination={dest} />
              ))}
            </div>
          ) : (
            <EmptyState
              title={`No destinations listed for ${selectedProvince} Province yet`}
              description="Try selecting another Sri Lankan province or view all destinations."
            />
          )}
        </div>
      </section>
    </div>
  );
}
