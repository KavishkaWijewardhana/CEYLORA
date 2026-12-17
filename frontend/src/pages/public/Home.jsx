import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { publicService } from '../../services/publicService';
import HeroSection from '../../components/home/HeroSection';
import RegionExplorer from '../../components/home/RegionExplorer';
import ExperienceHighlights from '../../components/home/ExperienceHighlights';
import WhyCeylonEscape from '../../components/home/WhyCeylonEscape';
import TestimonialsSection from '../../components/home/TestimonialsSection';
import TravelInspiration from '../../components/home/TravelInspiration';
import NewsletterBanner from '../../components/home/NewsletterBanner';
import DestinationCard from '../../components/destinations/DestinationCard';
import HotelCard from '../../components/hotels/HotelCard';
import GuideCard from '../../components/guides/GuideCard';
import { CardSkeleton } from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';

export default function Home() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadHome = async () => {
      try {
        const res = await publicService.getHomeData();
        if (!active) return;
        setData(res);
      } catch (err) {
        if (!active) return;
        setError(err.friendlyMessage || 'Could not load homepage data from the server.');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadHome();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="bg-[#F7F4EB]">
      <HeroSection stats={data?.stats} />

      {/* Popular Destinations */}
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

      <RegionExplorer regions={data?.regions || []} />

      {/* Recommended Hotels */}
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
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#20392C] hover:text-teal-700"
            >
              Browse All Hotels
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8">
            {loading ? (
              <CardSkeleton count={4} />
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

      {/* Top-Rated Tour Guides */}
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
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#20392C] hover:text-teal-700"
            >
              Meet All Guides
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8">
            {loading ? (
              <CardSkeleton count={4} />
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

      <ExperienceHighlights />
      <WhyCeylonEscape />
      <TestimonialsSection testimonials={data?.testimonials || []} />
      <TravelInspiration />
      <NewsletterBanner />
    </div>
  );
}
