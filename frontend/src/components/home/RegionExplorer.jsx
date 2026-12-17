import { Link } from 'react-router-dom';
import { MapPin, ArrowRight } from 'lucide-react';
import { PROVINCE_DESCRIPTIONS } from '../../utils/constants';
import LazyImage from '../common/LazyImage';
import { prefetchRoute } from '../../utils/prefetch';

export default function RegionExplorer({ regions = [] }) {
  return (
    <section className="py-16 bg-[#D9D3C4]/30">
      <div className="container-page">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-teal-700">
              Island-Wide Coverage
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-medium tracking-tight text-[#20392C] sm:text-4xl">
              Explore Sri Lanka by Region
            </h2>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#20392C] hover:text-teal-700"
          >
            Interactive Regional Guide
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {regions.map((region) => {
            const target = `/destinations?province=${encodeURIComponent(region.province)}`;
            return (
              <Link
                key={region.province}
                to={target}
                onMouseEnter={() => prefetchRoute(target)}
                onFocus={() => prefetchRoute(target)}
                className="group relative overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-card transition hover:-translate-y-0.5 hover:shadow-soft"
              >
                <div className="h-36 overflow-hidden">
                  <LazyImage
                    src={region.sampleImage}
                    alt={`${region.province} Province`}
                    maxWidth={480}
                    wrapperClassName="h-full w-full"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-forest-800">
                      {region.province} Province
                    </h3>
                    <span className="rounded-full bg-forest-50 px-2.5 py-0.5 text-xs font-bold text-forest-700">
                      {region.count} spots
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-forest-600">
                    {PROVINCE_DESCRIPTIONS[region.province] || 'Discover iconic landmarks and stays.'}
                  </p>
                  {region.highlights?.length > 0 && (
                    <p className="mt-2.5 flex items-center gap-1 truncate text-[11px] font-semibold text-teal-700">
                      <MapPin className="h-3 w-3 shrink-0" />
                      {region.highlights.join(' · ')}
                    </p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
