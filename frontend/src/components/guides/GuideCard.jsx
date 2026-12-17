import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Globe, Award, ShieldCheck } from 'lucide-react';
import RatingStars from '../common/RatingStars';
import LazyImage from '../common/LazyImage';
import { formatUSD } from '../../utils/formatters';
import { prefetchRoute } from '../../utils/prefetch';

export default function GuideCard({ guide }) {
  const targetPath = `/guides/${guide.slug || guide._id}`;
  const handlePrefetch = () => prefetchRoute(targetPath);
  const imageUrl =
    guide.profileImage?.url ||
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=75';

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.35 }}
      onMouseEnter={handlePrefetch}
      onFocus={handlePrefetch}
      className="group flex flex-col justify-between rounded-2xl border border-sand-200 bg-white p-5 shadow-card transition-shadow duration-300 hover:shadow-soft"
    >
      <div>
        <div className="flex items-start gap-4">
          <Link to={targetPath} className="relative shrink-0">
            <LazyImage
              src={imageUrl}
              alt={guide.fullName}
              maxWidth={256}
              wrapperClassName="h-[72px] w-[72px] rounded-2xl ring-2 ring-sand-200 transition group-hover:ring-gold-400"
              className="h-full w-full object-cover"
            />
            <span
              title="Admin Verified Tour Guide"
              className="absolute -bottom-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-teal-700 text-white shadow"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
            </span>
          </Link>

          <div className="min-w-0 flex-1">
            <Link to={`/guides/${guide.slug || guide._id}`}>
              <h3 className="truncate text-lg font-bold text-forest-800 transition group-hover:text-teal-700">
                {guide.fullName}
              </h3>
            </Link>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-teal-700">
              <Award className="h-3.5 w-3.5" />
              {guide.experienceYears} Years Experience
            </p>
            <div className="mt-1.5">
              <RatingStars rating={guide.averageRating} reviewCount={guide.reviewCount} />
            </div>
          </div>
        </div>

        <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-forest-600">{guide.bio}</p>

        <div className="mt-4 space-y-2">
          <div className="flex items-center gap-1.5 text-xs text-forest-600">
            <Globe className="h-3.5 w-3.5 shrink-0 text-teal-700" />
            <span className="truncate">{guide.languages?.join(', ')}</span>
          </div>

          {guide.tourCategories?.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {guide.tourCategories.slice(0, 2).map((cat) => (
                <span
                  key={cat}
                  className="rounded-lg bg-forest-50 px-2.5 py-1 text-[11px] font-semibold text-forest-700"
                >
                  {cat}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-sand-100 pt-3.5">
        <div>
          <span className="block text-[11px] font-medium text-forest-500">Daily Rate</span>
          <span className="text-base font-extrabold text-forest-800">
            {formatUSD(guide.pricing?.dailyRate)}
            <span className="text-xs font-normal text-forest-500">/day</span>
          </span>
        </div>
        <Link
          to={`/guides/${guide.slug || guide._id}`}
          className="rounded-xl bg-forest-700 px-4 py-2 text-xs font-semibold text-ivory-50 transition hover:bg-forest-600"
        >
          View Profile
        </Link>
      </div>
    </motion.article>
  );
}
