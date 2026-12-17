# Ceylon Escape — REST API Specification

Base URL: `/api`

All responses follow a standardized JSON envelope:

```json
{
  "success": true,
  "message": "Human-readable status message",
  "data": {},
  "pagination": {
    "page": 1,
    "limit": 12,
    "total": 45,
    "totalPages": 4
  }
}
```

Import [CeylonEscape.postman_collection.json](CeylonEscape.postman_collection.json) into Postman to test endpoints directly.

---

## 1. Health & Public Utilities
- `GET /api/health` — API and MongoDB connection health check
- `GET /api/public/home` — Featured destinations, regional breakdown, approved hotels, top guides, and testimonials
- `POST /api/contact` — Submit contact inquiry (`ContactMessage`)
- `POST /api/newsletter` — Subscribe to travel newsletter (`NewsletterSubscriber`)

## 2. Authentication (`/api/auth`)
- `POST /api/auth/register` — Register `tourist`, `hotel`, or `guide` (`admin` blocked)
- `POST /api/auth/login` — Authenticate and issue JWT (HTTP-only cookie + token)
- `POST /api/auth/logout` — Clear auth cookie
- `GET /api/auth/me` — Current authenticated user profile and role summary
- `PUT /api/auth/me` — Update current user profile (`fullName`, `phone`, `country`, `bio`)
- `POST /api/auth/forgot-password` — Generate reset token
- `POST /api/auth/reset-password` — Reset password with token

## 3. Destinations (`/api/destinations`)
- `GET /api/destinations` — List/filter/search/paginate destinations
- `GET /api/destinations/:id` — Destination details + nearby destinations + approved hotels + approved guides + published reviews
- `POST /api/destinations` — Create destination (`admin`)
- `PUT /api/destinations/:id` — Update destination (`admin`)
- `DELETE /api/destinations/:id` — Delete destination (`admin`)

## 4. Hotels, Rooms & Uploads (`/api/hotels`, `/api/rooms`, `/api/uploads`)
- `GET /api/hotels` — Public list (strictly `approvalStatus === 'approved'` and `isActive: true`) with filters
- `GET /api/hotels/:id` — Public hotel details & rooms (only approved)
- `GET /api/hotels/owner/my-hotel` — Hotel owner's hotel profile & rooms (`hotel`)
- `POST /api/hotels` — Create hotel profile (`hotel`, sets `approvalStatus: 'pending'`)
- `PUT /api/hotels/:id` — Update hotel profile (`hotel` owner / `admin`)
- `DELETE /api/hotels/:id` — Delete hotel & rooms (`admin`)
- `GET /api/rooms/my-rooms` — List rooms for owner's hotel (`hotel`)
- `POST /api/rooms` — Add room type to owner's hotel (`hotel`)
- `PUT /api/rooms/:id` — Update room pricing/availability (`hotel`)
- `DELETE /api/rooms/:id` — Delete room (`hotel`)
- `POST /api/uploads/image` — Upload single JPEG/PNG/WebP image to Cloudinary (`protect`)
- `POST /api/uploads/images` — Upload up to 6 images to Cloudinary (`protect`)

## 5. Hotel Bookings (`/api/hotel-bookings`)
- `GET /api/hotel-bookings/availability` — Check live room inventory for `hotelId`, `checkInDate`, `checkOutDate`
- `POST /api/hotel-bookings` — Create booking with atomic/transactional inventory check (`tourist`)
- `GET /api/hotel-bookings/my-bookings` — Tourist's hotel bookings (`tourist`)
- `GET /api/hotel-bookings/hotel-owner` — Incoming/confirmed bookings for hotel owner (`hotel`)
- `GET /api/hotel-bookings/:id` — Booking details (`tourist` owner, `hotel` owner, or `admin`)
- `PATCH /api/hotel-bookings/:id/status` — Confirm/reject/complete booking (`hotel` / `admin`)
- `PATCH /api/hotel-bookings/:id/cancel` — Cancel booking (`tourist` / `admin`)

## 6. Tour Guides (`/api/guides`)
- `GET /api/guides` — Public list (strictly `approvalStatus === 'approved'`) with filters
- `GET /api/guides/:id` — Guide profile details (strictly approved)
- `GET /api/guides/me/profile` — Guide's own profile (`guide`)
- `POST /api/guides/profile` — Create guide profile (`guide`, sets `approvalStatus: 'pending'`)
- `PUT /api/guides/profile` — Update guide profile & availability (`guide`)

## 7. Guide Bookings (`/api/guide-bookings`)
- `POST /api/guide-bookings` — Create tour guide booking request (`tourist`)
- `GET /api/guide-bookings/my-bookings` — Tourist's guide bookings (`tourist`)
- `GET /api/guide-bookings/guide` — Tour guide's incoming/accepted bookings (`guide`)
- `PATCH /api/guide-bookings/:id/status` — Accept/reject/cancel/complete booking

## 8. Reviews & Favourites (`/api/reviews`, `/api/favourites`)
- `GET /api/reviews` — List published reviews filtered by `targetType` and `targetId`
- `POST /api/reviews` — Submit review (confirmed/completed booking enforced for Hotels and Guides)
- `PUT /api/reviews/:id` — Edit own review and recalculate average rating
- `DELETE /api/reviews/:id` — Delete own review or admin delete
- `GET /api/favourites` — Current user's saved items
- `POST /api/favourites` — Toggle favourite (`Destination`, `Hotel`, `TourGuide`)
- `DELETE /api/favourites/:id` — Remove favourite

## 9. Notifications (`/api/notifications`)
- `GET /api/notifications` — Authenticated user's notifications & unread count
- `PATCH /api/notifications/read-all` — Mark all notifications as read
- `PATCH /api/notifications/:id/read` — Mark single notification as read

## 10. Admin (`/api/admin`)
- `GET /api/admin/dashboard` — Overview KPI counts & Recharts time-series analytics
- `GET /api/admin/users` — User management list
- `PATCH /api/admin/users/:id/status` — Suspend/activate user
- `GET /api/admin/hotels` — All hotels (including pending/rejected)
- `GET /api/admin/guides` — All guides (including pending/rejected)
- `PATCH /api/admin/hotels/:id/approval` — Approve or reject hotel with rejection reason
- `PATCH /api/admin/guides/:id/approval` — Approve or reject guide with rejection reason
- `GET /api/admin/bookings` — Unified hotel & guide booking oversight
- `GET /api/admin/reviews` — Review moderation queue
- `PATCH /api/admin/reviews/:id/moderation` — Set `published`, `flagged`, or `hidden`
- `GET /api/admin/reports` — Revenue, province coverage & contact inquiry reports
- `PATCH /api/admin/contact-messages/:id` — Update contact inquiry status (`new`, `read`, `replied`)
- `GET /api/admin/activity-logs` — System audit trail
