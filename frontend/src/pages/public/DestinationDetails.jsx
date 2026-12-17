import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  MapPin,
  Calendar,
  Wallet,
  Lightbulb,
  Compass,
  ArrowLeft,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import useLazyQuery from '../../hooks/useLazyQuery';
import { prefetchRoute } from '../../utils/prefetch';
import RatingStars from '../../components/common/RatingStars';
import FavouriteButton from '../../components/common/FavouriteButton';
import ReviewSection from '../../components/reviews/ReviewSection';
import LazyImage from '../../components/common/LazyImage';
import LazySection from '../../components/common/LazySection';
import { CardSkeleton, DetailSkeleton } from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import DestinationCard from '../../components/destinations/DestinationCard';
import HotelCard from '../../components/hotels/HotelCard';
import GuideCard from '../../components/guides/GuideCard';

const selectDetailData = (res) => res?.data || null;

export default function DestinationDetails() {
  const { id } = useParams();
  const { data: payload, loading, error, refetch } = useLazyQuery(
    id ? `/destinations/${id}` : null,
    {},
    { select: selectDetailData }
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  if (loading) return <DetailSkeleton />;
  if (error || !payload?.destination) {
    return (
      <div className="container-page py-16">
        <EmptyState
          title="Destination Not Found"
          description={error || 'The destination you requested does not exist.'}
          action={
            <Link to="/destinations" className="btn-primary">
              Back to Destinations
            </Link>
          }
        />
      </div>
    );
  }

  const { destination, relatedHotels = [], availableGuides = [], reviews = [] } = payload;
  const mapUrl = `https://www.google.com/maps?q=${destination.coordinates?.lat},${destination.coordinates?.lng}`;

  return (
    <div className="pb-16">
      <div className="container-page pt-8">
        <Link
          to="/destinations"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-600 hover:text-forest-800"
        >
          <ArrowLeft className="h-4 w-4" />
          All Destinations
        </Link>

        <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-forest-100 px-3 py-1 text-xs font-bold text-forest-800">
                {destination.category}
              </span>
              <span className="flex items-center gap-1 text-xs font-semibold text-teal-700">
                <MapPin className="h-3.5 w-3.5" />
                {destination.district} District · {destination.province} Province
              </span>
            </div>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-forest-800 sm:text-4xl">
              {destination.name}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <RatingStars
              rating={destination.averageRating}
              reviewCount={destination.reviewCount}
              size="md"
            />
            <FavouriteButton targetType="Destination" targetId={destination._id} />
            <a href={mapUrl} target="_blank" rel="noreferrer" className="btn-secondary text-xs">
              <ExternalLink className="h-3.5 w-3.5" />
              Map ({destination.coordinates?.lat.toFixed(2)},{' '}
              {destination.coordinates?.lng.toFixed(2)})
            </a>
          </div>
        </div>

        <div className="mt-6 grid gap-3 lg:grid-cols-12">
          <div className="overflow-hidden rounded-3xl lg:col-span-8">
            <LazyImage
              src={destination.mainImage?.url}
              alt={destination.name}
              priority
              maxWidth={1200}
              wrapperClassName="h-72 w-full sm:h-96"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
            {(destination.gallery?.length ? destination.gallery : [destination.mainImage])
              .slice(0, 2)
              .map((img, i) => (
                <div key={i} className="overflow-hidden rounded-2xl">
                  <LazyImage
                    src={img?.url}
                    alt={`${destination.name} view ${i + 1}`}
                    maxWidth={640}
                    wrapperClassName="h-36 w-full lg:h-[186px]"
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}
          </div>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            <section className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card">
              <h2 className="text-xl font-bold text-forest-800">About {destination.name}</h2>
              <p className="mt-3 text-sm leading-relaxed text-forest-700 sm:text-base">
                {destination.description}
              </p>
            </section>

            <div className="grid gap-6 sm:grid-cols-2">
              <section className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card">
                <h3 className="flex items-center gap-2 text-base font-bold text-forest-800">
                  <Compass className="h-5 w-5 text-teal-700" />
                  Popular Attractions
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-forest-700">
                  {destination.attractions?.map((attr) => (
                    <li key={attr} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                      <span>{attr}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card">
                <h3 className="text-base font-bold text-forest-800">Top Activities</h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {destination.activities?.map((act) => (
                    <span
                      key={act}
                      className="rounded-xl bg-forest-50 px-3 py-1.5 text-xs font-semibold text-forest-800"
                    >
                      {act}
                    </span>
                  ))}
                </div>
              </section>
            </div>

            {destination.travelTips?.length > 0 && (
              <section className="rounded-2xl border border-gold-200 bg-gold-100/50 p-6">
                <h3 className="flex items-center gap-2 text-base font-bold text-forest-800">
                  <Lightbulb className="h-5 w-5 text-gold-600" />
                  Local Travel Tips
                </h3>
                <ul className="mt-3 space-y-2 text-sm text-forest-700">
                  {destination.travelTips.map((tip) => (
                    <li key={tip}>• {tip}</li>
                  ))}
                </ul>
              </section>
            )}

            <LazySection minHeight="220px">
              <ReviewSection
                targetType="Destination"
                targetId={destination._id}
                initialReviews={reviews}
                onUpdated={refetch}
              />
            </LazySection>
          </div>

          <aside className="space-y-5 lg:col-span-4">
            <div className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card">
              <h3 className="flex items-center gap-2 text-base font-bold text-forest-800">
                <Calendar className="h-5 w-5 text-teal-700" />
                Best Time to Visit
              </h3>
              <p className="mt-2 text-sm text-forest-700">{destination.bestTimeToVisit}</p>

              <hr className="my-5 border-sand-200" />

              <h3 className="flex items-center gap-2 text-base font-bold text-forest-800">
                <Wallet className="h-5 w-5 text-teal-700" />
                Estimated Daily Expenses
              </h3>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-forest-600">Budget</dt>
                  <dd className="font-bold text-forest-800">
                    {destination.estimatedExpense?.budget}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-forest-600">Mid-Range</dt>
                  <dd className="font-bold text-forest-800">
                    {destination.estimatedExpense?.midRange}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-forest-600">Luxury</dt>
                  <dd className="font-bold text-forest-800">
                    {destination.estimatedExpense?.luxury}
                  </dd>
                </div>
              </dl>

              <div className="mt-6 flex flex-col gap-2.5">
                <Link
                  to={`/hotels?destination=${destination.slug}`}
                  onMouseEnter={() => prefetchRoute(`/hotels?destination=${destination.slug}`)}
                  className="btn-primary w-full text-center"
                >
                  Browse Hotels in {destination.name}
                </Link>
                <Link
                  to={`/guides?destination=${destination.slug}`}
                  onMouseEnter={() => prefetchRoute(`/guides?destination=${destination.slug}`)}
                  className="btn-secondary w-full text-center"
                >
                  Find Guides for {destination.name}
                </Link>
              </div>
            </div>
          </aside>
        </div>

        {relatedHotels.length > 0 && (
          <LazySection fallback={<CardSkeleton count={3} />} minHeight="320px" className="mt-14">
            <section>
              <h2 className="text-2xl font-extrabold text-forest-800">
                Verified Stays in {destination.name}
              </h2>
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {relatedHotels.map((hotel) => (
                  <HotelCard key={hotel._id} hotel={hotel} />
                ))}
              </div>
            </section>
          </LazySection>
        )}

        {availableGuides.length > 0 && (
          <LazySection fallback={<CardSkeleton count={3} />} minHeight="320px" className="mt-14">
            <section>
              <h2 className="text-2xl font-extrabold text-forest-800">
                Tour Guides Covering {destination.name}
              </h2>
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {availableGuides.map((guide) => (
                  <GuideCard key={guide._id} guide={guide} />
                ))}
              </div>
            </section>
          </LazySection>
        )}

        {destination.nearbyDestinations?.length > 0 && (
          <LazySection fallback={<CardSkeleton count={3} />} minHeight="320px" className="mt-14">
            <section>
              <h2 className="text-2xl font-extrabold text-forest-800">Nearby Destinations</h2>
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {destination.nearbyDestinations.map((near) => (
                  <DestinationCard key={near._id} destination={near} />
                ))}
              </div>
            </section>
          </LazySection>
        )}
      </div>
    </div>
  );
}
