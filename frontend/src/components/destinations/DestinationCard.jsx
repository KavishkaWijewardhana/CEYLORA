import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, ArrowUpRight } from 'lucide-react';
import RatingStars from '../common/RatingStars';
import LazyImage from '../common/LazyImage';
import { prefetchRoute } from '../../utils/prefetch';

export default function DestinationCard({ destination }) {
  const targetPath = `/destinations/${destination.slug || destination._id}`;
  const handlePrefetch = () => prefetchRoute(targetPath);

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.35 }}
      onMouseEnter={handlePrefetch}
      onFocus={handlePrefetch}
      className="group flex flex-col overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-card transition-shadow duration-300 hover:shadow-soft"
    >
      <Link to={targetPath} className="relative h-56 overflow-hidden">
        <LazyImage
          src={destination.mainImage?.url}
          alt={destination.name}
          maxWidth={640}
          wrapperClassName="h-full w-full"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-900/65 via-transparent to-transparent" />
        <span className="absolute left-3.5 top-3.5 rounded-full bg-ivory-50/90 px-3 py-1 text-xs font-bold text-forest-800 backdrop-blur-sm">
          {destination.category}
        </span>
        <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-end justify-between text-white">
          <div>
            <p className="flex items-center gap-1 text-xs font-medium text-sand-200">
              <MapPin className="h-3.5 w-3.5 text-gold-300" />
              {destination.province} Province
            </p>
            <h3 className="text-xl font-bold tracking-tight">{destination.name}</h3>
          </div>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur transition group-hover:bg-gold-500 group-hover:text-forest-900">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <p className="line-clamp-2 text-sm leading-relaxed text-forest-600">
          {destination.shortSummary}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-sand-100 pt-3.5">
          <RatingStars rating={destination.averageRating} reviewCount={destination.reviewCount} />
          <span className="text-xs font-semibold text-teal-700">
            {destination.district} District
          </span>
        </div>
      </div>
    </motion.article>
  );
}
