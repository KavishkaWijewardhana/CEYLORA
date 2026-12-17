import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Heart, Trash2, ArrowUpRight } from 'lucide-react';
import { favouriteService } from '../../services/favouriteService';
import { prefetchRoute } from '../../utils/prefetch';
import LazyImage from '../../components/common/LazyImage';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';

const TYPE_PATH = {
  Destination: '/destinations',
  Hotel: '/hotels',
  TourGuide: '/guides',
};

export default function MyFavourites() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    favouriteService
      .getAll()
      .then((list) => setItems(list))
      .catch((err) => toast.error(err.friendlyMessage || 'Could not load favourites'))
      .finally(() => setLoading(false));
  }, []);

  const handleRemove = async (favId) => {
    try {
      await favouriteService.remove(favId);
      setItems((prev) => prev.filter((item) => item._id !== favId));
      toast.success('Removed from favourites');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not remove favourite');
    }
  };

  if (loading) return <Loader label="Loading saved favourites..." />;

  const filtered = filter === 'All' ? items : items.filter((i) => i.targetType === filter);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-forest-800">My Saved Favourites</h2>
        <p className="text-sm text-forest-600">
          Revisit Sri Lankan destinations, hotels, and tour guides you bookmarked.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {['All', 'Destination', 'Hotel', 'TourGuide'].map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setFilter(type)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              filter === type
                ? 'bg-forest-700 text-white'
                : 'border border-sand-300 bg-white text-forest-700 hover:bg-sand-100'
            }`}
          >
            {type === 'All' ? 'All Saved' : `${type}s`}
          </button>
        ))}
      </div>

      {filtered.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((fav) => {
            const t = fav.targetId;
            const title = t.name || t.fullName;
            const img =
              t.mainImage?.url ||
              t.images?.[0]?.url ||
              t.profileImage?.url ||
              'https://images.unsplash.com/photo-1586613835341-78c143aef52c?auto=format&fit=crop&w=800&q=80';
            const link = `${TYPE_PATH[fav.targetType]}/${t.slug || t._id}`;

            return (
              <div
                key={fav._id}
                onMouseEnter={() => prefetchRoute(link)}
                className="overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-card"
              >
                <LazyImage
                  src={img}
                  alt={title}
                  maxWidth={600}
                  wrapperClassName="h-44 w-full"
                  className="h-full w-full object-cover"
                />
                <div className="p-4">
                  <span className="rounded-full bg-forest-50 px-2.5 py-0.5 text-[11px] font-bold text-forest-700">
                    {fav.targetType}
                  </span>
                  <h3 className="mt-2 text-lg font-bold text-forest-800">{title}</h3>
                  {t.province && (
                    <p className="text-xs text-forest-500">{t.province} Province</p>
                  )}
                  <div className="mt-4 flex items-center justify-between border-t border-sand-100 pt-3">
                    <Link
                      to={link}
                      className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 hover:underline"
                    >
                      View Details
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleRemove(fav._id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={Heart}
          title="No saved favourites yet"
          description="Click the Save button on any destination, hotel, or tour guide page to bookmark it here."
          action={
            <Link to="/destinations" className="btn-primary">
              Explore Sri Lanka
            </Link>
          }
        />
      )}
    </div>
  );
}
