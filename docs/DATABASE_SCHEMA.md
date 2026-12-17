# Ceylon Escape — Database Schema Architecture (MongoDB + Mongoose)

All schemas include `timestamps: true` (`createdAt`, `updatedAt`), appropriate indexes for search/filtering, and strict enum validation. Approval status is stored separately from account status.

---

## Entity Relationship Summary

```text
User (1) ──────── (0..1) Hotel (owner) ──────── (N) Room
 │                         │                        │
 │                         └──────── (N) HotelBooking ◄─── Room
 │
 ├──── (0..1) TourGuide (user) ──── (N) GuideBooking
 ├──── (N) Review (polymorphic target: Destination / Hotel / TourGuide)
 ├──── (N) Favourite (polymorphic target: Destination / Hotel / TourGuide)
 ├──── (N) Notification
 └──── (N) ActivityLog
```

---

## Models (13 Total)

### 1. `User`
- `fullName` (String, required, trimmed)
- `email` (String, required, unique, lowercase, indexed)
- `password` (String, required, hashed via `bcryptjs`, `select: false`)
- `phone` (String)
- `avatar` ({ `url`, `publicId` })
- `role` (Enum: `tourist`, `hotel`, `guide`, `admin` — public registration blocks `admin`)
- `accountStatus` (Enum: `active`, `suspended`, `pending`, default: `active`)
- `country` (String)
- `bio` (String)
- `resetPasswordToken`, `resetPasswordExpire`

### 2. `Destination`
- `name` (String, required, unique, indexed)
- `slug` (String, required, unique, indexed)
- `province` (Enum: Central, Southern, Western, Eastern, Northern, North Central, Uva, Sabaragamuwa, North Western)
- `district` (String, required, indexed)
- `category` (Enum: Cultural, Beach, Hill Country, Wildlife, Adventure, Heritage, Wellness)
- `description` (String, required)
- `shortSummary` (String)
- `mainImage` ({ `url`, `publicId` })
- `gallery` ([{ `url`, `publicId` }])
- `coordinates` ({ `lat`: Number, `lng`: Number })
- `attractions` ([String])
- `activities` ([String])
- `bestTimeToVisit` (String)
- `estimatedExpense` ({ `budget`: String, `midRange`: String, `luxury`: String })
- `travelTips` ([String])
- `nearbyDestinations` ([ObjectId -> Destination])
- `averageRating` (Number, default 0)
- `reviewCount` (Number, default 0)
- `isFeatured` (Boolean, default false)

### 3. `Hotel`
- `owner` (ObjectId -> User, required, indexed)
- `name` (String, required, indexed)
- `slug` (String, unique)
- `description` (String, required)
- `address` (String, required)
- `destination` (ObjectId -> Destination, required, indexed)
- `coordinates` ({ `lat`: Number, `lng`: Number })
- `images` ([{ `url`, `publicId` }])
- `facilities` ([String])
- `starCategory` (Number, min 1, max 5)
- `contactInfo` ({ `phone`, `email`, `website` })
- `cancellationPolicy` (String)
- `approvalStatus` (Enum: `pending`, `approved`, `rejected`, default: `pending`, indexed)
- `rejectionReason` (String)
- `approvedBy` (ObjectId -> User), `approvedAt` (Date)
- `isActive` (Boolean, default: true)
- `averageRating` (Number, default 0)
- `reviewCount` (Number, default 0)

### 4. `Room`
- `hotel` (ObjectId -> Hotel, required, indexed)
- `roomType` (String, required)
- `description` (String)
- `pricePerNight` (Number, required, min 0)
- `maxGuests` (Number, required, min 1)
- `totalRooms` (Number, required, min 1)
- `amenities` ([String])
- `images` ([{ `url`, `publicId` }])
- `isAvailable` (Boolean, default: true)

### 5. `HotelBooking`
- `bookingCode` (String, unique)
- `tourist` (ObjectId -> User, required, indexed)
- `hotel` (ObjectId -> Hotel, required, indexed)
- `room` (ObjectId -> Room, required)
- `checkInDate` (Date, required, indexed)
- `checkOutDate` (Date, required, indexed)
- `nights` (Number, required)
- `guests` (Number, required)
- `roomsBooked` (Number, required, min 1)
- `totalPrice` (Number, required)
- `specialRequests` (String)
- `status` (Enum: `pending`, `confirmed`, `rejected`, `cancelled`, `completed`, default: `pending`)
- `paymentStatus` (Enum: `unpaid`, `pending_gateway`, `paid`, `refunded`, default: `unpaid` — never marked `paid` without verified gateway confirmation)
- `cancellationReason` (String)
- `statusUpdatedAt` (Date)

### 6. `TourGuide`
- `user` (ObjectId -> User, required, unique, indexed)
- `fullName` (String, required, indexed)
- `profileImage` ({ `url`, `publicId` })
- `bio` (String, required)
- `experienceYears` (Number, required, min 0)
- `languages` ([String], indexed)
- `certifications` ([String])
- `areasCovered` ([ObjectId -> Destination])
- `tourCategories` ([String])
- `services` ([String])
- `pricing` ({ `dailyRate`: Number, `hourlyRate`: Number, `currency`: 'USD' })
- `unavailableDates` ([Date])
- `approvalStatus` (Enum: `pending`, `approved`, `rejected`, default: `pending`, indexed)
- `rejectionReason` (String)
- `approvedBy` (ObjectId -> User), `approvedAt` (Date)
- `isAvailable` (Boolean, default: true)
- `averageRating` (Number, default 0)
- `reviewCount` (Number, default 0)

### 7. `GuideBooking`
- `bookingCode` (String, unique)
- `tourist` (ObjectId -> User, required, indexed)
- `guide` (ObjectId -> TourGuide, required, indexed)
- `destination` (ObjectId -> Destination, required)
- `tourDate` (Date, required, indexed)
- `durationType` (Enum: `hourly`, `daily`, `multi_day`)
- `durationValue` (Number, required, min 1)
- `numberOfTourists` (Number, required, min 1)
- `tourPackage` (String, required)
- `specialRequirements` (String)
- `totalPrice` (Number, required)
- `status` (Enum: `pending`, `accepted`, `rejected`, `cancelled`, `completed`, default: `pending`)
- `paymentStatus` (Enum: `unpaid`, `pending_gateway`, `paid`, `refunded`, default: `unpaid`)

### 8. `Review`
- `user` (ObjectId -> User, required, indexed)
- `targetType` (Enum: `Destination`, `Hotel`, `TourGuide`, required)
- `targetId` (ObjectId, required, refPath: `targetType`, indexed)
- `bookingRef` (ObjectId — verified booking reference for Hotel/Guide reviews)
- `rating` (Number, required, min 1, max 5)
- `comment` (String, required)
- `photos` ([{ `url`, `publicId` }])
- `moderationStatus` (Enum: `published`, `flagged`, `hidden`, default: `published`)
- Unique compound index on `(user, targetType, targetId)` to prevent duplicate reviews.

### 9. `Favourite`
- `user` (ObjectId -> User, required, indexed)
- `targetType` (Enum: `Destination`, `Hotel`, `TourGuide`, required)
- `targetId` (ObjectId, required, refPath: `targetType`)
- Unique compound index on `(user, targetType, targetId)`.

### 10. `Notification`
- `recipient` (ObjectId -> User, required, indexed)
- `type` (Enum: `booking`, `approval`, `review`, `system`)
- `title` (String, required)
- `message` (String, required)
- `link` (String)
- `isRead` (Boolean, default: false)

### 11. `ContactMessage`
- `name`, `email`, `subject`, `message`, `status` (`new`, `read`, `replied`)

### 12. `NewsletterSubscriber`
- `email` (String, required, unique, lowercase), `isActive` (Boolean, default: true)

### 13. `ActivityLog`
- `actor` (ObjectId -> User)
- `action` (String, required)
- `entityType` (String)
- `entityId` (ObjectId)
- `metadata` (Mixed)
- `ipAddress` (String)
