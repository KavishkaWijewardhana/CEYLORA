import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Star,
  Phone,
  Mail,
  ShieldCheck,
  Users,
  BedDouble,
  CheckCircle2,
} from 'lucide-react';
import useLazyQuery from '../../hooks/useLazyQuery';
import RatingStars from '../../components/common/RatingStars';
import FavouriteButton from '../../components/common/FavouriteButton';
import HotelBookingForm from '../../components/bookings/HotelBookingForm';
import ReviewSection from '../../components/reviews/ReviewSection';
import LazyImage from '../../components/common/LazyImage';
import LazySection from '../../components/common/LazySection';
import { DetailSkeleton } from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import { formatUSD } from '../../utils/formatters';

const selectDetailData = (res) => res?.data || null;

export default function HotelDetails() {
  const { id } = useParams();
  const [selectedRoomId, setSelectedRoomId] = useState('');

  const { data: payload, loading, error, refetch } = useLazyQuery(
    id ? `/hotels/${id}` : null,
    {},
    { select: selectDetailData }
  );

  useEffect(() => {
    if (payload?.rooms?.length) {
      setSelectedRoomId((prev) =>
        payload.rooms.some((r) => r._id === prev) ? prev : payload.rooms[0]._id
      );
    }
  }, [payload?.rooms]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  if (loading) return <DetailSkeleton />;
  if (error || !payload?.hotel) {
    return (
      <div className="container-page py-16">
        <EmptyState
          title="Hotel Unavailable"
          description={error || 'This hotel does not exist or is awaiting administrator approval.'}
          action={
            <Link to="/hotels" className="btn-primary">
              Browse Approved Hotels
            </Link>
          }
        />
      </div>
    );
  }

  const { hotel, rooms = [], reviews = [] } = payload;

  return (
    <div className="pb-16 pt-8">
      <div className="container-page">
        <Link
          to="/hotels"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-600 hover:text-forest-800"
        >
          <ArrowLeft className="h-4 w-4" />
          All Hotels
        </Link>

        <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-forest-800 px-3 py-1 text-xs font-bold text-gold-300">
                <Star className="h-3 w-3 fill-gold-400 text-gold-400" />
                {hotel.starCategory}-Star Property
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700">
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin Verified
              </span>
            </div>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-forest-800 sm:text-4xl">
              {hotel.name}
            </h1>
            <p className="mt-1.5 flex items-center gap-1.5 text-sm text-forest-600">
              <MapPin className="h-4 w-4 text-teal-700" />
              {hotel.address} ·{' '}
              <Link
                to={`/destinations/${hotel.destination?.slug || hotel.destination?._id}`}
                className="font-semibold text-teal-700 hover:underline"
              >
                {hotel.destination?.name}
              </Link>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <RatingStars rating={hotel.averageRating} reviewCount={hotel.reviewCount} size="md" />
            <FavouriteButton targetType="Hotel" targetId={hotel._id} />
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {hotel.images?.map((img, idx) => (
            <div
              key={idx}
              className={`overflow-hidden rounded-2xl ${
                idx === 0 && hotel.images.length > 1 ? 'sm:col-span-2 lg:col-span-2' : ''
              }`}
            >
              <LazyImage
                src={img.url}
                alt={`${hotel.name} photo ${idx + 1}`}
                priority={idx === 0}
                maxWidth={idx === 0 ? 1200 : 640}
                wrapperClassName="h-72 w-full sm:h-80"
                className="h-full w-full object-cover"
              />
            </div>
          ))}
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            <section className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card">
              <h2 className="text-xl font-bold text-forest-800">Property Overview</h2>
              <p className="mt-3 text-sm leading-relaxed text-forest-700 sm:text-base">
                {hotel.description}
              </p>

              <h3 className="mt-6 text-sm font-bold uppercase tracking-wider text-forest-600">
                Facilities & Amenities
              </h3>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2 md:grid-cols-3">
                {hotel.facilities?.map((fac) => (
                  <div key={fac} className="flex items-center gap-2 text-sm text-forest-700">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-700" />
                    <span>{fac}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-extrabold text-forest-800">Available Room Types</h2>
              {rooms.length ? (
                rooms.map((room) => {
                  const isSelected = selectedRoomId === room._id;
                  return (
                    <div
                      key={room._id}
                      className={`flex flex-col justify-between gap-4 rounded-2xl border bg-white p-6 shadow-card transition sm:flex-row sm:items-center ${
                        isSelected ? 'border-teal-600 ring-2 ring-teal-600/15' : 'border-sand-200'
                      }`}
                    >
                      <div className="space-y-2">
                        <h3 className="text-lg font-bold text-forest-800">{room.roomType}</h3>
                        <p className="text-sm text-forest-600">{room.description}</p>
                        <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-forest-600">
                          <span className="flex items-center gap-1">
                            <Users className="h-3.5 w-3.5 text-teal-700" />
                            Up to {room.maxGuests} guests
                          </span>
                          <span className="flex items-center gap-1">
                            <BedDouble className="h-3.5 w-3.5 text-teal-700" />
                            {room.totalRooms} rooms in inventory
                          </span>
                        </div>
                        {room.amenities?.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {room.amenities.map((am) => (
                              <span
                                key={am}
                                className="rounded-lg bg-ivory-200 px-2.5 py-1 text-[11px] font-medium text-forest-700"
                              >
                                {am}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="shrink-0 border-t border-sand-100 pt-4 text-left sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0 sm:text-right">
                        <span className="block text-xs text-forest-500">Nightly Rate</span>
                        <p className="text-2xl font-extrabold text-forest-800">
                          {formatUSD(room.pricePerNight)}
                        </p>
                        <button
                          type="button"
                          onClick={() => setSelectedRoomId(room._id)}
                          className={`mt-3 w-full sm:w-auto text-xs ${
                            isSelected ? 'btn-teal' : 'btn-secondary'
                          }`}
                        >
                          {isSelected ? 'Selected for Booking' : 'Select Room'}
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <EmptyState
                  title="No room types published yet"
                  description="This hotel has not listed room inventory yet."
                />
              )}
            </section>

            <LazySection minHeight="220px">
              <ReviewSection
                targetType="Hotel"
                targetId={hotel._id}
                initialReviews={reviews}
                onUpdated={refetch}
              />
            </LazySection>
          </div>

          <aside className="space-y-5 lg:col-span-4">
            <div className="sticky top-24 space-y-5">
              <HotelBookingForm
                hotel={hotel}
                rooms={rooms}
                selectedRoomId={selectedRoomId}
                onSelectRoom={setSelectedRoomId}
              />

              <div className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card">
                <h3 className="text-base font-bold text-forest-800">Cancellation Policy</h3>
                <p className="mt-2 text-sm text-forest-600">{hotel.cancellationPolicy}</p>

                <hr className="my-4 border-sand-200" />

                <h3 className="text-base font-bold text-forest-800">Property Contact</h3>
                <div className="mt-3 space-y-2 text-sm text-forest-700">
                  {hotel.contactInfo?.phone && (
                    <p className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-teal-700" />
                      {hotel.contactInfo.phone}
                    </p>
                  )}
                  {hotel.contactInfo?.email && (
                    <p className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-teal-700" />
                      {hotel.contactInfo.email}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
