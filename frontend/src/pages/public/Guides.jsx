import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { guideService } from '../../services/guideService';
import { GUIDE_CATEGORIES, GUIDE_LANGUAGES } from '../../utils/constants';
import GuideCard from '../../components/guides/GuideCard';
import { CardSkeleton } from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';

export default function Guides() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [language, setLanguage] = useState(searchParams.get('language') || 'All');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [destination, setDestination] = useState(searchParams.get('destination') || '');
  const [maxDailyRate, setMaxDailyRate] = useState(searchParams.get('maxDailyRate') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'rating');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const next = {};
    if (search.trim()) next.search = search.trim();
    if (language !== 'All') next.language = language;
    if (category !== 'All') next.category = category;
    if (destination.trim()) next.destination = destination.trim();
    if (maxDailyRate) next.maxDailyRate = maxDailyRate;
    if (sort !== 'rating') next.sort = sort;
    if (page > 1) next.page = String(page);
    setSearchParams(next, { replace: true });
  }, [search, language, category, destination, maxDailyRate, sort, page, setSearchParams]);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await guideService.getAll({
          search: search.trim() || undefined,
          language: language !== 'All' ? language : undefined,
          category: category !== 'All' ? category : undefined,
          destination: destination.trim() || undefined,
          maxDailyRate: maxDailyRate || undefined,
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
        setError(err.friendlyMessage || 'Failed to load tour guides');
      } finally {
        if (active) setLoading(false);
      }
    }, 220);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, language, category, destination, maxDailyRate, sort, page]);

  const resetFilters = () => {
    setSearch('');
    setLanguage('All');
    setCategory('All');
    setDestination('');
    setMaxDailyRate('');
    setSort('rating');
    setPage(1);
  };

  return (
    <div className="py-10">
      <div className="container-page">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-700">
            Certified Local Guides
          </p>
          <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-forest-800 sm:text-4xl">
            Hire Verified Sri Lankan Tour Guides
          </h1>
          <p className="mt-2 text-sm text-forest-600">
            Explore profiles vetted by Ceylon Escape administrators—filter by spoken language,
            specialty, destination area, and daily rate.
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
                placeholder="Search guide name, expertise..."
                className="w-full rounded-xl border border-sand-200 bg-ivory-100 py-2.5 pl-10 pr-3 text-sm text-forest-800 focus:border-teal-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <select
                value={language}
                onChange={(e) => {
                  setLanguage(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by language"
                className="w-full rounded-xl border border-sand-200 bg-ivory-100 px-3 py-2.5 text-sm text-forest-800 focus:border-teal-600 focus:bg-white focus:outline-none"
              >
                {GUIDE_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang === 'All' ? 'All Languages' : lang}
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
                aria-label="Filter by tour specialty"
                className="w-full rounded-xl border border-sand-200 bg-ivory-100 px-3 py-2.5 text-sm text-forest-800 focus:border-teal-600 focus:bg-white focus:outline-none"
              >
                {GUIDE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'All' ? 'All Specialties' : cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <input
                type="number"
                min="0"
                value={maxDailyRate}
                onChange={(e) => {
                  setMaxDailyRate(e.target.value);
                  setPage(1);
                }}
                placeholder="Max USD / day"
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
                aria-label="Sort guides"
                className="w-full rounded-xl border border-sand-200 bg-ivory-100 px-3 py-2.5 text-sm text-forest-800 focus:border-teal-600 focus:bg-white focus:outline-none"
              >
                <option value="rating">Top Rated</option>
                <option value="experience_desc">Most Experienced</option>
                <option value="price_asc">Rate: Low to High</option>
                <option value="price_desc">Rate: High to Low</option>
              </select>
            </div>
          </div>

          {(search || language !== 'All' || category !== 'All' || destination || maxDailyRate) && (
            <div className="mt-3 flex justify-end border-t border-sand-100 pt-3">
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 hover:underline"
              >
                <X className="h-3.5 w-3.5" />
                Reset Filters
              </button>
            </div>
          )}
        </div>

        <div className="mt-8">
          {loading ? (
            <CardSkeleton count={6} />
          ) : error ? (
            <EmptyState title="Unable to load guides" description={error} />
          ) : items.length ? (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((guide) => (
                  <GuideCard key={guide._id} guide={guide} />
                ))}
              </div>
              <Pagination pagination={pagination} onPageChange={setPage} />
            </>
          ) : (
            <EmptyState
              title="No tour guides match your filters"
              description="Try adjusting language, specialty, or daily budget filters."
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
