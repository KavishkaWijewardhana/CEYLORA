import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, Award, Globe, CheckCircle2, MapPin } from 'lucide-react';
import useLazyQuery from '../../hooks/useLazyQuery';
import { prefetchRoute } from '../../utils/prefetch';
import RatingStars from '../../components/common/RatingStars';
import FavouriteButton from '../../components/common/FavouriteButton';
import GuideBookingForm from '../../components/bookings/GuideBookingForm';
import ReviewSection from '../../components/reviews/ReviewSection';
import LazyImage from '../../components/common/LazyImage';
import LazySection from '../../components/common/LazySection';
import { DetailSkeleton } from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';

const selectDetailData = (res) => res?.data || null;

export default function GuideDetails() {
  const { id } = useParams();
  const { data: payload, loading, error, refetch } = useLazyQuery(
    id ? `/guides/${id}` : null,
    {},
    { select: selectDetailData }
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  if (loading) return <DetailSkeleton />;
  if (error || !payload?.guide) {
    return (
      <div className="container-page py-16">
        <EmptyState
          title="Tour Guide Unavailable"
          description={error || 'This guide profile does not exist or is awaiting admin verification.'}
          action={
            <Link to="/guides" className="btn-primary">
              Browse Verified Guides
            </Link>
          }
        />
      </div>
    );
  }

  const { guide, reviews = [] } = payload;

  return (
    <div className="pb-16 pt-8">
      <div className="container-page">
        <Link
          to="/guides"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-600 hover:text-forest-800"
        >
          <ArrowLeft className="h-4 w-4" />
          All Tour Guides
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            <div className="flex flex-col gap-6 rounded-3xl border border-sand-200 bg-white p-6 shadow-card sm:flex-row sm:items-center">
              <LazyImage
                src={
                  guide.profileImage?.url ||
                  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=75'
                }
                alt={guide.fullName}
                priority
                maxWidth={320}
                wrapperClassName="h-28 w-28 shrink-0 rounded-2xl ring-4 ring-sand-100"
                className="h-full w-full object-cover"
              />

              <div className="flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Admin-Verified Sri Lankan Guide
                  </span>
                  <FavouriteButton targetType="TourGuide" targetId={guide._id} />
                </div>
                <h1 className="mt-2 text-2xl font-extrabold text-forest-800 sm:text-3xl">
                  {guide.fullName}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-4 text-xs font-semibold text-forest-600">
                  <span className="flex items-center gap-1">
                    <Award className="h-4 w-4 text-teal-700" />
                    {guide.experienceYears} Years Guiding
                  </span>
                  <span className="flex items-center gap-1">
                    <Globe className="h-4 w-4 text-teal-700" />
                    {guide.languages?.join(', ')}
                  </span>
                </div>
                <div className="mt-3">
                  <RatingStars
                    rating={guide.averageRating}
                    reviewCount={guide.reviewCount}
                    size="md"
                  />
                </div>
              </div>
            </div>

            <section className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card">
              <h2 className="text-xl font-bold text-forest-800">Biography & Guiding Style</h2>
              <p className="mt-3 text-sm leading-relaxed text-forest-700 sm:text-base">
                {guide.bio}
              </p>

              <div className="mt-6 grid gap-6 sm:grid-cols-2">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-forest-600">
                    Services Offered
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-forest-700">
                    {guide.services?.map((srv) => (
                      <li key={srv} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                        <span>{srv}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-forest-600">
                    Certifications
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-forest-700">
                    {guide.certifications?.map((cert) => (
                      <li key={cert} className="flex items-start gap-2">
                        <Award className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" />
                        <span>{cert}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            {guide.areasCovered?.length > 0 && (
              <section className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card">
                <h2 className="text-lg font-bold text-forest-800">Regions & Destinations Covered</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {guide.areasCovered.map((dest) => (
                    <Link
                      key={dest._id}
                      to={`/destinations/${dest.slug || dest._id}`}
                      onMouseEnter={() => prefetchRoute(`/destinations/${dest.slug || dest._id}`)}
                      className="flex items-center gap-3 rounded-xl border border-sand-200 p-3 transition hover:border-teal-600 hover:bg-ivory-100"
                    >
                      {dest.mainImage?.url && (
                        <LazyImage
                          src={dest.mainImage.url}
                          alt={dest.name}
                          maxWidth={160}
                          wrapperClassName="h-12 w-12 shrink-0 rounded-lg"
                          className="h-full w-full object-cover"
                        />
                      )}
                      <div>
                        <p className="text-sm font-bold text-forest-800">{dest.name}</p>
                        <p className="flex items-center gap-1 text-xs text-forest-500">
                          <MapPin className="h-3 w-3" />
                          {dest.province} Province
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            <LazySection minHeight="220px">
              <ReviewSection
                targetType="TourGuide"
                targetId={guide._id}
                initialReviews={reviews}
                onUpdated={refetch}
              />
            </LazySection>
          </div>

          <aside className="lg:col-span-4">
            <div className="sticky top-24">
              <GuideBookingForm guide={guide} />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
