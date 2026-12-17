import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { destinationService } from '../../services/destinationService';
import { DESTINATION_CATEGORIES, SRI_LANKA_PROVINCES } from '../../utils/constants';
import DestinationCard from '../../components/destinations/DestinationCard';
import { CardSkeleton } from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';

export default function Destinations() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [province, setProvince] = useState(searchParams.get('province') || 'All');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [activity, setActivity] = useState(searchParams.get('activity') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'rating');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const nextParams = {};
    if (search.trim()) nextParams.search = search.trim();
    if (province !== 'All') nextParams.province = province;
    if (category !== 'All') nextParams.category = category;
    if (activity.trim()) nextParams.activity = activity.trim();
    if (sort !== 'rating') nextParams.sort = sort;
    if (page > 1) nextParams.page = String(page);
    setSearchParams(nextParams, { replace: true });
  }, [search, province, category, activity, sort, page, setSearchParams]);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await destinationService.getAll({
          search: search.trim() || undefined,
          province: province !== 'All' ? province : undefined,
          category: category !== 'All' ? category : undefined,
          activity: activity.trim() || undefined,
          sort,
          page,
          limit: 9,
        });
        if (!active) return;
        setItems(res.data?.items || []);
        setPagination(res.pagination || null);
        setError('');
      } catch (err) {
        if (!active) return;
        setError(err.friendlyMessage || 'Failed to load destinations');
      } finally {
        if (active) setLoading(false);
      }
    }, 220);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, province, category, activity, sort, page]);

  const resetFilters = () => {
    setSearch('');
    setProvince('All');
    setCategory('All');
    setActivity('');
    setSort('rating');
    setPage(1);
  };

  return (
    <div className="py-10">
      <div className="container-page">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-700">
            Destination Directory
          </p>
          <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-forest-800 sm:text-4xl">
            Discover Sri Lankan Destinations
          </h1>
          <p className="mt-2 text-sm text-forest-600">
            Search across all provinces by heritage site, beach cove, mountain trail, or activity.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="mt-8 rounded-2xl border border-sand-200 bg-white p-4 shadow-card">
          <div className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-4">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-forest-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search name, district, attraction..."
                className="w-full rounded-xl border border-sand-200 bg-ivory-100 py-2.5 pl-10 pr-3 text-sm text-forest-800 focus:border-teal-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <select
                value={province}
                onChange={(e) => {
                  setProvince(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by province"
                className="w-full rounded-xl border border-sand-200 bg-ivory-100 px-3 py-2.5 text-sm text-forest-800 focus:border-teal-600 focus:bg-white focus:outline-none"
              >
                {SRI_LANKA_PROVINCES.map((p) => (
                  <option key={p} value={p}>
                    {p === 'All' ? 'All Provinces' : p}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by interest category"
                className="w-full rounded-xl border border-sand-200 bg-ivory-100 px-3 py-2.5 text-sm text-forest-800 focus:border-teal-600 focus:bg-white focus:outline-none"
              >
                {DESTINATION_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c === 'All' ? 'All Interests' : c}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <input
                type="text"
                value={activity}
                onChange={(e) => {
                  setActivity(e.target.value);
                  setPage(1);
                }}
                placeholder="Activity (e.g. Surfing)"
                className="w-full rounded-xl border border-sand-200 bg-ivory-100 px-3 py-2.5 text-sm text-forest-800 focus:border-teal-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                aria-label="Sort destinations"
                className="w-full rounded-xl border border-sand-200 bg-ivory-100 px-3 py-2.5 text-sm text-forest-800 focus:border-teal-600 focus:bg-white focus:outline-none"
              >
                <option value="rating">Top Rated</option>
                <option value="popular">Most Reviewed</option>
                <option value="name_asc">Name (A–Z)</option>
              </select>
            </div>
          </div>

          {(search || province !== 'All' || category !== 'All' || activity) && (
            <div className="mt-3 flex items-center justify-between border-t border-sand-100 pt-3 text-xs text-forest-600">
              <span className="flex items-center gap-1.5">
                <SlidersHorizontal className="h-3.5 w-3.5 text-teal-700" />
                Showing {pagination?.total ?? items.length} matching destinations
              </span>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline"
              >
                <X className="h-3.5 w-3.5" />
                Reset Filters
              </button>
            </div>
          )}
        </div>

        {/* Listing Grid */}
        <div className="mt-8">
          {loading ? (
            <CardSkeleton count={6} />
          ) : error ? (
            <EmptyState title="Could not load destinations" description={error} />
          ) : items.length ? (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((dest) => (
                  <DestinationCard key={dest._id} destination={dest} />
                ))}
              </div>
              <Pagination pagination={pagination} onPageChange={setPage} />
            </>
          ) : (
            <EmptyState
              title="No destinations match your filters"
              description="Try clearing your search term or selecting a broader Sri Lankan province."
              action={
                <button type="button" onClick={resetFilters} className="btn-secondary">
                  Clear All Filters
                </button>
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}
