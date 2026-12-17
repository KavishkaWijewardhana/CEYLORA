import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Star, BedDouble } from 'lucide-react';
import RatingStars from '../common/RatingStars';
import LazyImage from '../common/LazyImage';
import { formatUSD } from '../../utils/formatters';
import { prefetchRoute } from '../../utils/prefetch';

export default function HotelCard({ hotel }) {
  const targetPath = `/hotels/${hotel.slug || hotel._id}`;
  const handlePrefetch = () => prefetchRoute(targetPath);
  const imageUrl =
    hotel.images?.[0]?.url ||
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=75';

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
      <Link to={targetPath} className="relative h-52 overflow-hidden">
        <LazyImage
          src={imageUrl}
          alt={hotel.name}
          maxWidth={640}
          wrapperClassName="h-full w-full"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1 rounded-full bg-forest-900/80 px-2.5 py-1 text-xs font-semibold text-gold-300 backdrop-blur-sm">
          <Star className="h-3 w-3 fill-gold-400 text-gold-400" />
          {hotel.starCategory}-Star
        </span>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <p className="flex items-center gap-1 text-xs font-semibold text-teal-700">
            <MapPin className="h-3.5 w-3.5" />
            {hotel.destination?.name || 'Sri Lanka'}
            {hotel.destination?.province ? `, ${hotel.destination.province}` : ''}
          </p>
          <Link to={`/hotels/${hotel.slug || hotel._id}`}>
            <h3 className="mt-1.5 text-lg font-bold text-forest-800 transition group-hover:text-teal-700">
              {hotel.name}
            </h3>
          </Link>
          <p className="mt-1.5 line-clamp-2 text-sm text-forest-600">{hotel.description}</p>

          {hotel.facilities?.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {hotel.facilities.slice(0, 3).map((facility) => (
                <span
                  key={facility}
                  className="rounded-lg bg-ivory-200 px-2.5 py-1 text-[11px] font-medium text-forest-700"
                >
                  {facility}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-sand-100 pt-3.5">
          <RatingStars rating={hotel.averageRating} reviewCount={hotel.reviewCount} />
          <div className="text-right">
            <span className="flex items-center justify-end gap-1 text-xs text-forest-500">
              <BedDouble className="h-3.5 w-3.5" />
              From
            </span>
            <p className="text-base font-extrabold text-forest-800">
              {hotel.startingPrice !== null && hotel.startingPrice !== undefined
                ? `${formatUSD(hotel.startingPrice)}/night`
                : 'View Rooms'}
            </p>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
