import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Destination from '../models/Destination.js';
import Hotel from '../models/Hotel.js';
import Room from '../models/Room.js';
import TourGuide from '../models/TourGuide.js';
import Review from '../models/Review.js';
import HotelBooking from '../models/HotelBooking.js';
import GuideBooking from '../models/GuideBooking.js';
import Favourite from '../models/Favourite.js';
import Notification from '../models/Notification.js';
import ActivityLog from '../models/ActivityLog.js';
import { destinationsSeedData } from './destinationsData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const seedDatabase = async () => {
  try {
    await connectDB();
    console.log('Connected to MongoDB. Clearing existing sample collections...');

    await Promise.all([
      ActivityLog.deleteMany({}),
      Notification.deleteMany({}),
      Favourite.deleteMany({}),
      GuideBooking.deleteMany({}),
      HotelBooking.deleteMany({}),
      Review.deleteMany({}),
      Room.deleteMany({}),
      Hotel.deleteMany({}),
      TourGuide.deleteMany({}),
      Destination.deleteMany({}),
      User.deleteMany({}),
    ]);

    // 1. Create sample users (admin, tourists, hotel owners, tour guides)
    const users = await User.create(
      [
      {
        fullName: 'Kasun Perera',
        email: 'admin@ceylonescape.lk',
        password: 'Password123!',
        role: 'admin',
        country: 'Sri Lanka',
        phone: '+94112345678',
      },
      {
        fullName: 'Amaya Silva',
        email: 'tourist1@ceylonescape.lk',
        password: 'Password123!',
        role: 'tourist',
        country: 'United Kingdom',
        avatar: { url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80' },
      },
      {
        fullName: 'Liam Henderson',
        email: 'tourist2@ceylonescape.lk',
        password: 'Password123!',
        role: 'tourist',
        country: 'Australia',
        avatar: { url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80' },
      },
      {
        fullName: 'Nimali Jayawardena',
        email: 'hotel1@ceylonescape.lk',
        password: 'Password123!',
        role: 'hotel',
        country: 'Sri Lanka',
      },
      {
        fullName: 'Roshan De Mel',
        email: 'hotel2@ceylonescape.lk',
        password: 'Password123!',
        role: 'hotel',
        country: 'Sri Lanka',
      },
      {
        fullName: 'Chamara Wijesinghe',
        email: 'guide1@ceylonescape.lk',
        password: 'Password123!',
        role: 'guide',
        country: 'Sri Lanka',
      },
      {
        fullName: 'Dilani Fernando',
        email: 'guide2@ceylonescape.lk',
        password: 'Password123!',
        role: 'guide',
        country: 'Sri Lanka',
      },
      {
        fullName: 'Suresh Subramaniam',
        email: 'guide3@ceylonescape.lk',
        password: 'Password123!',
        role: 'guide',
        country: 'Sri Lanka',
      },
      {
        fullName: 'Tharindu Bandara',
        email: 'guide4@ceylonescape.lk',
        password: 'Password123!',
        role: 'guide',
        country: 'Sri Lanka',
      },
      {
        fullName: 'Unapproved Guide Applicant',
        email: 'pendingguide@ceylonescape.lk',
        password: 'Password123!',
        role: 'guide',
        country: 'Sri Lanka',
      },
    ].map((u) => ({ ...u, isEmailVerified: true, accountStatus: 'active' }))
    );

    const [adminUser, tourist1, tourist2, hotelOwner1, hotelOwner2, guideUser1, guideUser2, guideUser3, guideUser4, pendingGuideUser] = users;

    // 2. Insert all 33 Sri Lankan destinations and link nearby destinations
    const insertedDestinations = await Destination.insertMany(
      destinationsSeedData.map(({ nearbySlugs, ...rest }) => rest)
    );

    const destBySlug = new Map(insertedDestinations.map((d) => [d.slug, d]));

    await Promise.all(
      destinationsSeedData.map((item) => {
        const current = destBySlug.get(item.slug);
        const nearbyIds = (item.nearbySlugs || [])
          .map((slug) => destBySlug.get(slug)?._id)
          .filter(Boolean);
        return Destination.findByIdAndUpdate(current._id, { nearbyDestinations: nearbyIds });
      })
    );

    // 3. Create approved hotels (+ 1 pending hotel to verify admin approval gate)
    const hotels = await Hotel.insertMany([
      {
        owner: hotelOwner1._id,
        name: 'Kandy Hills Heritage Sanctuary',
        slug: 'kandy-hills-heritage-sanctuary',
        description:
          'A serene colonial-inspired boutique retreat overlooking misty Kandy hills, featuring infinity plunge pools, Kandyan culinary dining, and private yoga decks.',
        address: '42 Upper Lake Ridge Road, Kandy',
        destination: destBySlug.get('kandy')._id,
        coordinates: { lat: 7.2891, lng: 80.6412 },
        images: [
          { url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80' },
          { url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80' },
        ],
        facilities: ['Infinity Pool', 'Spa & Ayurveda', 'Free Wi-Fi', 'Mountain View', 'Fine Dining', 'Airport Shuttle'],
        starCategory: 5,
        contactInfo: { phone: '+94 81 222 4510', email: 'stay@kandyhills.lk', website: 'https://kandyhills.lk' },
        cancellationPolicy: 'Free cancellation up to 48 hours prior to check-in.',
        approvalStatus: 'approved',
        approvedBy: adminUser._id,
        approvedAt: new Date(),
        isActive: true,
      },
      {
        owner: hotelOwner1._id,
        name: 'Sigiriya Canopy Eco Lodge',
        slug: 'sigiriya-canopy-eco-lodge',
        description:
          'Elevated timber pavilions tucked inside lush dry-zone forest just 10 minutes from Lion Rock, offering organic farm-to-table dining and stargazing decks.',
        address: 'Lion Rock Trail, Inamaluwa, Sigiriya',
        destination: destBySlug.get('sigiriya')._id,
        coordinates: { lat: 7.9512, lng: 80.7455 },
        images: [
          { url: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80' },
          { url: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80' },
        ],
        facilities: ['Swimming Pool', 'Eco Tours', 'Free Wi-Fi', 'Bicycle Rental', 'Restaurant', 'Free Parking'],
        starCategory: 4,
        contactInfo: { phone: '+94 66 228 6012', email: 'reservations@sigiriyacanopy.lk' },
        cancellationPolicy: 'Free cancellation up to 72 hours before check-in.',
        approvalStatus: 'approved',
        approvedBy: adminUser._id,
        approvedAt: new Date(),
        isActive: true,
      },
      {
        owner: hotelOwner2._id,
        name: 'Fort Bastion Manor Galle',
        slug: 'fort-bastion-manor-galle',
        description:
          'Restored 18th-century Dutch merchant mansion inside UNESCO Galle Fort with courtyard plunge pool, hand-crafted teak suites, and ocean rampart access.',
        address: '18 Lighthouse Street, Galle Fort, Galle',
        destination: destBySlug.get('galle')._id,
        coordinates: { lat: 6.0268, lng: 80.2179 },
        images: [
          { url: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80' },
          { url: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80' },
        ],
        facilities: ['Courtyard Pool', 'Heritage Architecture', 'Free Wi-Fi', 'Air Conditioning', 'Boutique Cafe'],
        starCategory: 5,
        contactInfo: { phone: '+94 91 224 8890', email: 'concierge@fortbastion.lk' },
        cancellationPolicy: 'Free cancellation up to 48 hours before arrival.',
        approvalStatus: 'approved',
        approvedBy: adminUser._id,
        approvedAt: new Date(),
        isActive: true,
      },
      {
        owner: hotelOwner2._id,
        name: 'Ella Cloud Ridge Chalets',
        slug: 'ella-cloud-ridge-chalets',
        description:
          'Glass-fronted valley chalets perched directly facing Ella Gap and Little Adam’s Peak, designed for sunrise coffee over drifting mountain mist.',
        address: 'Passara Road, Ella',
        destination: destBySlug.get('ella')._id,
        coordinates: { lat: 6.8685, lng: 81.0502 },
        images: [
          { url: 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=1200&q=80' },
          { url: 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=1200&q=80' },
        ],
        facilities: ['Mountain View', 'Breakfast Included', 'Free Wi-Fi', 'Private Balcony', 'Hiking Desk'],
        starCategory: 4,
        contactInfo: { phone: '+94 57 222 8114', email: 'hello@ellacloudridge.lk' },
        cancellationPolicy: 'Free cancellation up to 24 hours before check-in.',
        approvalStatus: 'approved',
        approvedBy: adminUser._id,
        approvedAt: new Date(),
        isActive: true,
      },
      {
        owner: hotelOwner2._id,
        name: 'Mirissa Palm Cove Villas',
        slug: 'mirissa-palm-cove-villas',
        description:
          'Steps from golden sands and Coconut Tree Hill, offering sunlit ocean-breeze suites, surf board storage, and whale-watching concierge.',
        address: 'Sunanda Road, Mirissa',
        destination: destBySlug.get('mirissa')._id,
        coordinates: { lat: 5.9462, lng: 80.4689 },
        images: [
          { url: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80' },
          { url: 'https://images.unsplash.com/photo-1573052905904-34ad8c27f0cc?auto=format&fit=crop&w=1200&q=80' },
        ],
        facilities: ['Beachfront', 'Swimming Pool', 'Surf Rental', 'Free Wi-Fi', 'Spa & Ayurveda'],
        starCategory: 4,
        contactInfo: { phone: '+94 41 225 4910', email: 'stay@mirissapalmcove.lk' },
        cancellationPolicy: 'Free cancellation up to 48 hours before arrival.',
        approvalStatus: 'approved',
        approvedBy: adminUser._id,
        approvedAt: new Date(),
        isActive: true,
      },
      {
        owner: hotelOwner1._id,
        name: 'Nilaveli Coral Shores Resort',
        slug: 'nilaveli-coral-shores-resort',
        description:
          'Breezy east-coast beachfront sanctuary overlooking Pigeon Island, featuring dive-center excursions, tropical gardens, and fresh lagoon seafood.',
        address: '11th Mile Post, Nilaveli, Trincomalee',
        destination: destBySlug.get('nilaveli')._id,
        coordinates: { lat: 8.6981, lng: 81.1922 },
        images: [
          { url: 'https://images.unsplash.com/photo-1561501900-3701fa6a0864?auto=format&fit=crop&w=1200&q=80' },
        ],
        facilities: ['Beachfront', 'Diving Center', 'Swimming Pool', 'Free Wi-Fi', 'Restaurant'],
        starCategory: 4,
        contactInfo: { phone: '+94 26 223 1900', email: 'info@nilavelicoral.lk' },
        approvalStatus: 'approved',
        approvedBy: adminUser._id,
        approvedAt: new Date(),
        isActive: true,
      },
      // Pending hotel (must NEVER appear in public hotel endpoints)
      {
        owner: hotelOwner2._id,
        name: 'Pending Unlisted Test Resort',
        slug: 'pending-unlisted-test-resort',
        description: 'Awaiting admin verification before becoming publicly discoverable.',
        address: 'Test Lane, Colombo',
        destination: destBySlug.get('colombo')._id,
        images: [{ url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80' }],
        facilities: ['Free Wi-Fi'],
        starCategory: 3,
        approvalStatus: 'pending',
        isActive: true,
      },
    ]);

    // 4. Create Rooms for Approved Hotels
    const rooms = await Room.insertMany([
      {
        hotel: hotels[0]._id,
        roomType: 'Deluxe Hill View Suite',
        description: 'Spacious king suite with private verandah overlooking the misty hills of Kandy.',
        pricePerNight: 165,
        maxGuests: 2,
        totalRooms: 8,
        amenities: ['King Bed', 'Private Balcony', 'Rain Shower', 'Espresso Machine'],
      },
      {
        hotel: hotels[0]._id,
        roomType: 'Royal Kandyan Villa',
        description: 'Two-bedroom heritage pavilion with private plunge pool and butler service.',
        pricePerNight: 290,
        maxGuests: 4,
        totalRooms: 4,
        amenities: ['Private Plunge Pool', '2 King Beds', 'Living Lounge', 'Breakfast Included'],
      },
      {
        hotel: hotels[1]._id,
        roomType: 'Forest Canopy Chalet',
        description: 'Elevated wooden eco-chalet surrounded by dry-zone birdlife and lotus ponds.',
        pricePerNight: 135,
        maxGuests: 2,
        totalRooms: 10,
        amenities: ['Queen Bed', 'Outdoor Shower', 'Hammock Deck', 'Air Conditioning'],
      },
      {
        hotel: hotels[2]._id,
        roomType: 'Dutch Courtyard Suite',
        description: 'High-ceilinged heritage suite featuring four-poster teak bed and antique terrazzo floors.',
        pricePerNight: 210,
        maxGuests: 2,
        totalRooms: 6,
        amenities: ['Four-Poster King Bed', 'Courtyard Access', 'Breakfast Included', 'Air Conditioning'],
      },
      {
        hotel: hotels[3]._id,
        roomType: 'Ella Gap Panoramic Chalet',
        description: 'Floor-to-ceiling glass chalet framing dramatic sunrises over Ella Gap.',
        pricePerNight: 120,
        maxGuests: 2,
        totalRooms: 7,
        amenities: ['Mountain Terrace', 'Tea & Coffee Bar', 'Hot Water', 'Free Wi-Fi'],
      },
      {
        hotel: hotels[4]._id,
        roomType: 'Ocean Breeze Villa',
        description: 'Steps from Mirissa surf with private tropical garden shower and veranda.',
        pricePerNight: 145,
        maxGuests: 3,
        totalRooms: 9,
        amenities: ['Ocean View', 'Queen + Daybed', 'Air Conditioning', 'Breakfast Included'],
      },
      {
        hotel: hotels[5]._id,
        roomType: 'Pigeon Island Beachfront Room',
        description: 'Bright coastal room opening onto white Nilaveli sands.',
        pricePerNight: 130,
        maxGuests: 2,
        totalRooms: 12,
        amenities: ['Sea Facing Patio', 'Air Conditioning', 'Snorkel Gear Storage'],
      },
    ]);

    // 5. Create Approved Tour Guides (+ 1 pending guide hidden from public endpoints)
    const guides = await TourGuide.insertMany([
      {
        user: guideUser1._id,
        fullName: 'Chamara Wijesinghe',
        slug: 'chamara-wijesinghe',
        profileImage: { url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=80' },
        bio: 'SLTDA-licensed National Tourist Guide Lecturer with 11 years guiding archaeological, Buddhist heritage, and wildlife journeys across Sri Lanka’s Cultural Triangle.',
        experienceYears: 11,
        languages: ['English', 'German', 'Sinhala'],
        certifications: ['SLTDA National Tourist Guide Lecturer', 'First Aid & Wilderness Safety'],
        areasCovered: [
          destBySlug.get('sigiriya')._id,
          destBySlug.get('kandy')._id,
          destBySlug.get('anuradhapura')._id,
          destBySlug.get('polonnaruwa')._id,
          destBySlug.get('dambulla')._id,
        ],
        tourCategories: ['Cultural & Heritage', 'Archaeology', 'Wildlife Safaris'],
        services: ['Private Cultural Triangle Tours', 'Custom Multi-Day Itineraries', 'Museum & Temple Interpretation'],
        pricing: { dailyRate: 85, hourlyRate: 15, currency: 'USD' },
        approvalStatus: 'approved',
        approvedBy: adminUser._id,
        approvedAt: new Date(),
        isAvailable: true,
      },
      {
        user: guideUser2._id,
        fullName: 'Dilani Fernando',
        slug: 'dilani-fernando',
        profileImage: { url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80' },
        bio: 'Certified highland trekking specialist and tea-country storyteller leading sunrise hikes in Ella, Horton Plains, and Knuckles Mountain Range.',
        experienceYears: 7,
        languages: ['English', 'French', 'Sinhala'],
        certifications: ['SLTDA Area Guide — Central Highlands', 'Mountain Trail Rescue Certified'],
        areasCovered: [
          destBySlug.get('ella')._id,
          destBySlug.get('nuwara-eliya')._id,
          destBySlug.get('haputale')._id,
          destBySlug.get('kandy')._id,
        ],
        tourCategories: ['Hill Country & Trekking', 'Tea Country Experiences', 'Photography Tours'],
        services: ['Guided Sunrise Hikes', 'Ceylon Tea Estate Immersion', 'Scenic Railway Coordination'],
        pricing: { dailyRate: 70, hourlyRate: 12, currency: 'USD' },
        approvalStatus: 'approved',
        approvedBy: adminUser._id,
        approvedAt: new Date(),
        isAvailable: true,
      },
      {
        user: guideUser3._id,
        fullName: 'Suresh Subramaniam',
        slug: 'suresh-subramaniam',
        profileImage: { url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80' },
        bio: 'Northern & Eastern Sri Lanka cultural and coastal specialist connecting travelers with Jaffna kovils, Delft Island ponies, and Trincomalee marine heritage.',
        experienceYears: 9,
        languages: ['English', 'Tamil', 'Sinhala'],
        certifications: ['SLTDA Chauffeur Guide License', 'Community Heritage Specialist'],
        areasCovered: [
          destBySlug.get('jaffna')._id,
          destBySlug.get('delft-island')._id,
          destBySlug.get('trincomalee')._id,
          destBySlug.get('nilaveli')._id,
        ],
        tourCategories: ['Cultural & Heritage', 'Culinary Tours', 'Island & Coastal'],
        services: ['Jaffna Food & Temple Walks', 'Delft Island Ferry Logistics', 'East Coast Snorkel Trips'],
        pricing: { dailyRate: 75, hourlyRate: 14, currency: 'USD' },
        approvalStatus: 'approved',
        approvedBy: adminUser._id,
        approvedAt: new Date(),
        isAvailable: true,
      },
      {
        user: guideUser4._id,
        fullName: 'Tharindu Bandara',
        slug: 'tharindu-bandara',
        profileImage: { url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=600&q=80' },
        bio: 'Southern coast naturalist and Galle Fort historian guiding rainforest trails in Sinharaja, coastal walks in Galle, and ethical marine safaris in Mirissa.',
        experienceYears: 8,
        languages: ['English', 'Spanish', 'Sinhala'],
        certifications: ['Sinharaja Rainforest Licensed Naturalist', 'UNESCO Galle Heritage Guide'],
        areasCovered: [
          destBySlug.get('galle')._id,
          destBySlug.get('mirissa')._id,
          destBySlug.get('sinharaja')._id,
          destBySlug.get('unawatuna')._id,
        ],
        tourCategories: ['Wildlife & Rainforest', 'Heritage Walks', 'Coastal Eco-Tours'],
        services: ['Sinharaja Birdwatching Walks', 'Galle Fort Sunset Heritage Walk', 'South Coast Day Tours'],
        pricing: { dailyRate: 80, hourlyRate: 14, currency: 'USD' },
        approvalStatus: 'approved',
        approvedBy: adminUser._id,
        approvedAt: new Date(),
        isAvailable: true,
      },
      {
        user: pendingGuideUser._id,
        fullName: 'Pending Guide Applicant',
        slug: 'pending-guide-applicant',
        bio: 'Profile submitted and pending admin approval.',
        experienceYears: 2,
        languages: ['English'],
        areasCovered: [destBySlug.get('colombo')._id],
        pricing: { dailyRate: 50, hourlyRate: 10, currency: 'USD' },
        approvalStatus: 'pending',
        isAvailable: true,
      },
    ]);

    // 6. Create authentic published reviews and update average ratings
    const reviews = await Review.insertMany([
      {
        user: tourist1._id,
        targetType: 'Destination',
        targetId: destBySlug.get('sigiriya')._id,
        rating: 5,
        comment:
          'Climbing Lion Rock at sunrise was unforgettable. The ancient water gardens and panoramic views across the forest canopy exceeded every expectation.',
      },
      {
        user: tourist2._id,
        targetType: 'Destination',
        targetId: destBySlug.get('ella')._id,
        rating: 5,
        comment:
          'Ella’s mountain air, the hike up Little Adam’s Peak, and watching the train cross Nine Arch Bridge felt straight out of a postcard.',
      },
      {
        user: tourist1._id,
        targetType: 'Destination',
        targetId: destBySlug.get('galle')._id,
        rating: 5,
        comment:
          'Galle Fort at golden hour is pure magic—cobblestone streets, boutique galleries, and ocean breezes from the old ramparts.',
      },
      {
        user: tourist2._id,
        targetType: 'Destination',
        targetId: destBySlug.get('kandy')._id,
        rating: 4,
        comment:
          'The Temple of the Tooth ceremony at dusk was deeply moving, and Peradeniya Botanical Gardens are extraordinarily peaceful.',
      },
      {
        user: tourist1._id,
        targetType: 'Hotel',
        targetId: hotels[0]._id,
        rating: 5,
        comment:
          'Impeccable Sri Lankan hospitality! Waking up to mist rolling over Kandy’s hills from our verandah was pure bliss.',
      },
      {
        user: tourist2._id,
        targetType: 'Hotel',
        targetId: hotels[2]._id,
        rating: 5,
        comment:
          'Staying inside Galle Fort in a restored Dutch manor made our trip. Quiet courtyard pool and attentive staff.',
      },
      {
        user: tourist1._id,
        targetType: 'TourGuide',
        targetId: guides[0]._id,
        rating: 5,
        comment:
          'Chamara brought Sigiriya and Polonnaruwa to life with rich historical storytelling and seamless timing to avoid crowds.',
      },
      {
        user: tourist2._id,
        targetType: 'TourGuide',
        targetId: guides[1]._id,
        rating: 5,
        comment:
          'Dilani planned an extraordinary sunrise trek in Ella and connected us with an authentic family-run tea estate.',
      },
    ]);

    // Recalculate and persist exact averageRating & reviewCount for destinations, hotels, and guides
    const updateAggregates = async (Model, targetType) => {
      const stats = await Review.aggregate([
        { $match: { targetType, moderationStatus: 'published' } },
        {
          $group: {
            _id: '$targetId',
            avg: { $avg: '$rating' },
            count: { $sum: 1 },
          },
        },
      ]);

      await Promise.all(
        stats.map((row) =>
          Model.findByIdAndUpdate(row._id, {
            averageRating: Number(row.avg.toFixed(1)),
            reviewCount: row.count,
          })
        )
      );
    };

    await Promise.all([
      updateAggregates(Destination, 'Destination'),
      updateAggregates(Hotel, 'Hotel'),
      updateAggregates(TourGuide, 'TourGuide'),
    ]);

    // 7. Create sample bookings & notifications so portals and analytics charts show live activity
    const nextWeek = new Date(Date.now() + 7 * 86400000);
    const nextWeekPlusTwo = new Date(Date.now() + 9 * 86400000);

    await HotelBooking.create([
      {
        bookingCode: 'CEH-SEED01',
        tourist: tourist1._id,
        hotel: hotels[0]._id,
        room: rooms[0]._id,
        checkInDate: nextWeek,
        checkOutDate: nextWeekPlusTwo,
        nights: 2,
        guests: 2,
        roomsBooked: 1,
        totalPrice: 330,
        status: 'confirmed',
        paymentStatus: 'unpaid',
      },
      {
        bookingCode: 'CEH-SEED02',
        tourist: tourist2._id,
        hotel: hotels[2]._id,
        room: rooms[3]._id,
        checkInDate: nextWeek,
        checkOutDate: nextWeekPlusTwo,
        nights: 2,
        guests: 2,
        roomsBooked: 1,
        totalPrice: 420,
        status: 'pending',
        paymentStatus: 'unpaid',
      },
    ]);

    await GuideBooking.create({
      bookingCode: 'CEG-SEED01',
      tourist: tourist1._id,
      guide: guides[0]._id,
      destination: destBySlug.get('sigiriya')._id,
      tourDate: nextWeek,
      durationType: 'daily',
      durationValue: 2,
      numberOfTourists: 2,
      tourPackage: 'Cultural & Heritage',
      totalPrice: 170,
      status: 'accepted',
      paymentStatus: 'unpaid',
    });

    await Notification.create({
      recipient: tourist1._id,
      type: 'booking',
      title: 'Hotel Booking Confirmed',
      message: 'Your booking CEH-SEED01 at Kandy Hills Heritage Sanctuary is confirmed.',
      link: '/tourist/bookings',
    });

    console.log(
      `Seeded ${insertedDestinations.length} destinations, ${hotels.length} hotels (1 pending), ${guides.length} tour guides (1 pending), ${reviews.length} reviews, and sample bookings.`
    );
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seeder failed:', error);
    await mongoose.connection.close();
    process.exit(1);
  }
};

seedDatabase();
