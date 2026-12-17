import { lazy } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import useLazyQuery from '../../hooks/useLazyQuery';
import { prefetchRoute } from '../../utils/prefetch';
import HeroSection from '../../components/home/HeroSection';
import DestinationCard from '../../components/destinations/DestinationCard';
import HotelCard from '../../components/hotels/HotelCard';
import GuideCard from '../../components/guides/GuideCard';
import LazySection from '../../components/common/LazySection';
import { CardSkeleton, SectionSkeleton } from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';

// Lazy-load below-the-fold homepage sections so initial paint stays ultra-fast
const RegionExplorer = lazy(() => import('../../components/home/RegionExplorer'));
const ExperienceHighlights = lazy(() => import('../../components/home/ExperienceHighlights'));
const WhyCeylonEscape = lazy(() => import('../../components/home/WhyCeylonEscape'));
const TestimonialsSection = lazy(() => import('../../components/home/TestimonialsSection'));
const TravelInspiration = lazy(() => import('../../components/home/TravelInspiration'));
const NewsletterBanner = lazy(() => import('../../components/home/NewsletterBanner'));

const selectHomePayload = (res) => res?.data || null;

export default function Home() {
  const { data, loading, error } = useLazyQuery('/public/home', {}, { select: selectHomePayload });

  return (
    <div className="bg-[#F7F4EB]">
      <HeroSection stats={data?.stats} />

      {/* Popular Destinations (above / near fold) */}
      <section id="featured-destinations" className="py-16">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-teal-700">
                Handpicked Wonders
              </p>
              <h2 className="mt-1.5 font-serif text-3xl font-medium tracking-tight text-[#20392C] sm:text-4xl">
                Popular Sri Lankan Destinations
              </h2>
            </div>
            <Link
              to="/destinations"
              onMouseEnter={() => prefetchRoute('/destinations')}
              onFocus={() => prefetchRoute('/destinations')}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#20392C] hover:text-teal-700"
            >
              View All Destinations
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8">
            {loading ? (
              <CardSkeleton count={6} />
            ) : error ? (
              <EmptyState title="Unable to load destinations" description={error} />
            ) : data?.featuredDestinations?.length ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {data.featuredDestinations.map((destination) => (
                  <DestinationCard key={destination._id} destination={destination} />
                ))}
              </div>
            ) : (
              <EmptyState
                title="No destinations seeded yet"
                description="Run the backend database seed script to populate Sri Lankan destinations."
              />
            )}
          </div>
        </div>
      </section>

      <LazySection fallback={<SectionSkeleton cards={4} columns={4} />} minHeight="380px">
        <RegionExplorer regions={data?.regions || []} />
      </LazySection>

      {/* Recommended Hotels */}
      <LazySection fallback={<SectionSkeleton cards={4} columns={4} />} minHeight="420px">
        <section className="py-16">
          <div className="container-page">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-teal-700">
                  Verified Stays
                </p>
                <h2 className="mt-1.5 font-serif text-3xl font-medium tracking-tight text-[#20392C] sm:text-4xl">
                  Recommended Hotels & Eco-Lodges
                </h2>
              </div>
              <Link
                to="/hotels"
                onMouseEnter={() => prefetchRoute('/hotels')}
                onFocus={() => prefetchRoute('/hotels')}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#20392C] hover:text-teal-700"
              >
                Browse All Hotels
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8">
              {loading ? (
                <CardSkeleton count={4} columns={4} />
              ) : data?.recommendedHotels?.length ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {data.recommendedHotels.map((hotel) => (
                    <HotelCard key={hotel._id} hotel={hotel} />
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="No approved hotels found"
                  description="Approved partner hotels will appear here once verified by an administrator."
                />
              )}
            </div>
          </div>
        </section>
      </LazySection>

      {/* Top-Rated Tour Guides */}
      <LazySection fallback={<SectionSkeleton cards={4} columns={4} />} minHeight="420px">
        <section className="py-16 bg-[#D9D3C4]/30">
          <div className="container-page">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-teal-700">
                  Licensed Local Experts
                </p>
                <h2 className="mt-1.5 font-serif text-3xl font-medium tracking-tight text-[#20392C] sm:text-4xl">
                  Top-Rated Tour Guides
                </h2>
              </div>
              <Link
                to="/guides"
                onMouseEnter={() => prefetchRoute('/guides')}
                onFocus={() => prefetchRoute('/guides')}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#20392C] hover:text-teal-700"
              >
                Meet All Guides
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8">
              {loading ? (
                <CardSkeleton count={4} columns={4} />
              ) : data?.topGuides?.length ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {data.topGuides.map((guide) => (
                    <GuideCard key={guide._id} guide={guide} />
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="No approved guides available"
                  description="Approved tour guides will appear here once verified by an administrator."
                />
              )}
            </div>
          </div>
        </section>
      </LazySection>

      <LazySection fallback={<SectionSkeleton cards={3} columns={3} />} minHeight="320px">
        <ExperienceHighlights />
      </LazySection>

      <LazySection fallback={<SectionSkeleton cards={3} columns={3} />} minHeight="300px">
        <WhyCeylonEscape />
      </LazySection>

      <LazySection fallback={<SectionSkeleton cards={3} columns={3} />} minHeight="320px">
        <TestimonialsSection testimonials={data?.testimonials || []} />
      </LazySection>

      <LazySection fallback={<SectionSkeleton cards={3} columns={3} />} minHeight="280px">
        <TravelInspiration />
      </LazySection>

      <LazySection minHeight="240px">
        <NewsletterBanner />
      </LazySection>
    </div>
  );
}
