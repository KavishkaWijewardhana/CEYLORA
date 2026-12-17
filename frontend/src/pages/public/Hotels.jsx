import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { hotelService } from '../../services/hotelService';
import { HOTEL_FACILITIES, SRI_LANKA_PROVINCES } from '../../utils/constants';
import HotelCard from '../../components/hotels/HotelCard';
import { CardSkeleton } from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';

export default function Hotels() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [destination, setDestination] = useState(searchParams.get('destination') || '');
  const [province, setProvince] = useState(searchParams.get('province') || 'All');
  const [starCategory, setStarCategory] = useState(searchParams.get('starCategory') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [selectedFacilities, setSelectedFacilities] = useState(
    searchParams.get('facilities')?.split(',').filter(Boolean) || []
  );
  const [sort, setSort] = useState(searchParams.get('sort') || 'rating');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const next = {};
    if (search.trim()) next.search = search.trim();
    if (destination.trim()) next.destination = destination.trim();
    if (province !== 'All') next.province = province;
    if (starCategory) next.starCategory = starCategory;
    if (maxPrice) next.maxPrice = maxPrice;
    if (selectedFacilities.length) next.facilities = selectedFacilities.join(',');
    if (sort !== 'rating') next.sort = sort;
    if (page > 1) next.page = String(page);
    setSearchParams(next, { replace: true });
  }, [search, destination, province, starCategory, maxPrice, selectedFacilities, sort, page, setSearchParams]);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await hotelService.getAll({
          search: search.trim() || undefined,
          destination: destination.trim() || undefined,
          province: province !== 'All' ? province : undefined,
          starCategory: starCategory || undefined,
          maxPrice: maxPrice || undefined,
          facilities: selectedFacilities.length ? selectedFacilities.join(',') : undefined,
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
        setError(err.friendlyMessage || 'Failed to load hotels');
      } finally {
        if (active) setLoading(false);
      }
    }, 220);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, destination, province, starCategory, maxPrice, selectedFacilities, sort, page]);

  const toggleFacility = (fac) => {
    setPage(1);
    setSelectedFacilities((prev) =>
      prev.includes(fac) ? prev.filter((item) => item !== fac) : [...prev, fac]
    );
  };

  const resetFilters = () => {
    setSearch('');
    setDestination('');
    setProvince('All');
    setStarCategory('');
    setMaxPrice('');
    setSelectedFacilities([]);
    setSort('rating');
    setPage(1);
  };

  return (
    <div className="py-10">
      <div className="container-page">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-700">
            Verified Accommodations
          </p>
          <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-forest-800 sm:text-4xl">
            Approved Hotels, Villas & Eco-Lodges
          </h1>
          <p className="mt-2 text-sm text-forest-600">
            Only admin-approved properties across Sri Lanka are listed here with transparent nightly
            room rates.
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-sand-200 bg-white p-5 shadow-card">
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
                placeholder="Hotel name or location..."
                className="w-full rounded-xl border border-sand-200 bg-ivory-100 py-2.5 pl-10 pr-3 text-sm text-forest-800 focus:border-teal-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <select
                value={province}
                onChange={(e) => {
                  setDestination('');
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
                value={starCategory}
                onChange={(e) => {
                  setStarCategory(e.target.value);
                  setPage(1);
                }}
                aria-label="Minimum star rating"
                className="w-full rounded-xl border border-sand-200 bg-ivory-100 px-3 py-2.5 text-sm text-forest-800 focus:border-teal-600 focus:bg-white focus:outline-none"
              >
                <option value="">Any Star Rating</option>
                <option value="5">5 Stars</option>
                <option value="4">4+ Stars</option>
                <option value="3">3+ Stars</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  setPage(1);
                }}
                placeholder="Max USD / night"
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
                aria-label="Sort hotels"
                className="w-full rounded-xl border border-sand-200 bg-ivory-100 px-3 py-2.5 text-sm text-forest-800 focus:border-teal-600 focus:bg-white focus:outline-none"
              >
                <option value="rating">Top Rated</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="stars_desc">Star Category</option>
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-sand-100 pt-4">
            <span className="mr-1 flex items-center gap-1 text-xs font-semibold text-forest-600">
              <SlidersHorizontal className="h-3.5 w-3.5 text-teal-700" />
              Facilities:
            </span>
            {HOTEL_FACILITIES.map((fac) => {
              const active = selectedFacilities.includes(fac);
              return (
                <button
                  key={fac}
                  type="button"
                  onClick={() => toggleFacility(fac)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    active
                      ? 'bg-forest-700 text-white'
                      : 'bg-ivory-200 text-forest-700 hover:bg-sand-200'
                  }`}
                >
                  {fac}
                </button>
              );
            })}
            {(search || destination || province !== 'All' || starCategory || maxPrice || selectedFacilities.length > 0) && (
              <button
                type="button"
                onClick={resetFilters}
                className="ml-auto inline-flex items-center gap-1 text-xs font-bold text-teal-700 hover:underline"
              >
                <X className="h-3.5 w-3.5" />
                Clear Filters
              </button>
            )}
          </div>
        </div>

        <div className="mt-8">
          {loading ? (
            <CardSkeleton count={6} />
          ) : error ? (
            <EmptyState title="Unable to load hotels" description={error} />
          ) : items.length ? (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((hotel) => (
                  <HotelCard key={hotel._id} hotel={hotel} />
                ))}
              </div>
              <Pagination pagination={pagination} onPageChange={setPage} />
            </>
          ) : (
            <EmptyState
              title="No approved hotels match your criteria"
              description="Try adjusting your max price, facilities, or province filter."
              action={
                <button type="button" onClick={resetFilters} className="btn-secondary">
                  Reset Filters
                </button>
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}
