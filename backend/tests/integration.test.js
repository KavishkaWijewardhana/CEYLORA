import test, { after, before, describe } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import app from '../src/app.js';
import { authorizeRoles } from '../src/middleware/roleMiddleware.js';
import {
  generateBookingCode,
  normalizeDateRange,
} from '../src/services/bookingService.js';
import {
  generateResetToken,
  hashToken,
  signAccessToken,
  verifyAccessToken,
} from '../src/services/authService.js';
import { validateAndFormatCountryPhone } from '../src/utils/countries.js';
import { buildVerificationEmailHtml } from '../src/services/emailService.js';
import { cacheResponse, invalidateCache } from '../src/middleware/cacheMiddleware.js';

let server;
let baseUrl;

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
});

describe('Ceylon Escape — HTTP Security, Validation & Service Integration Tests', () => {
  test('GET /api/health returns 200 with standardized envelope', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.service, 'ceylon-escape-api');
  });

  test('Unknown route returns 404 operational error JSON', async () => {
    const res = await fetch(`${baseUrl}/api/non-existent-route`);
    const body = await res.json();

    assert.equal(res.status, 404);
    assert.equal(body.success, false);
    assert.match(body.message, /Route not found/);
  });

  test('POST /api/auth/register blocks self-assigning admin role', async () => {
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Malicious User',
        email: 'badadmin@example.com',
        password: 'Password123!',
        role: 'admin',
      }),
    });
    const body = await res.json();

    assert.equal(res.status, 400);
    assert.equal(body.success, false);
  });

  test('Public contact and newsletter endpoints validate request payloads', async () => {
    const contactRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'A', email: 'not-an-email', subject: 'Hi', message: 'short' }),
    });
    assert.equal(contactRes.status, 400);

    const newsRes = await fetch(`${baseUrl}/api/newsletter`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'invalid' }),
    });
    assert.equal(newsRes.status, 400);
  });

  test('Protected endpoints reject unauthenticated requests with 401', async () => {
    const protectedEndpoints = [
      '/api/auth/me',
      '/api/hotels/owner/my-hotel',
      '/api/rooms/my-rooms',
      '/api/guides/me/profile',
      '/api/hotel-bookings/my-bookings',
      '/api/hotel-bookings/hotel-owner',
      '/api/guide-bookings/my-bookings',
      '/api/guide-bookings/guide',
      '/api/favourites',
      '/api/notifications',
      '/api/admin/dashboard',
      '/api/admin/users',
      '/api/admin/hotels',
      '/api/admin/guides',
      '/api/admin/bookings',
      '/api/admin/reviews',
      '/api/admin/reports',
      '/api/admin/activity-logs',
    ];

    const results = await Promise.all(
      protectedEndpoints.map((path) => fetch(`${baseUrl}${path}`).then((r) => r.status))
    );

    results.forEach((status, idx) => {
      assert.equal(status, 401, `Expected 401 for ${protectedEndpoints[idx]}, got ${status}`);
    });
  });

  test('GET /api/hotel-bookings/availability requires hotelId, checkInDate, and checkOutDate', async () => {
    const res = await fetch(`${baseUrl}/api/hotel-bookings/availability`);
    assert.equal(res.status, 400);
  });

  test('RBAC middleware enforces allowedRoles and rejects unauthorized roles with 403', () => {
    const guard = authorizeRoles('admin');
    let nextErr = null;
    guard({ user: { role: 'tourist' } }, {}, (err) => {
      nextErr = err;
    });
    assert.ok(nextErr);
    assert.equal(nextErr.statusCode, 403);

    let allowedErr = 'not-called';
    guard({ user: { role: 'admin' } }, {}, (err) => {
      allowedErr = err;
    });
    assert.equal(allowedErr, undefined);
  });

  test('JWT and reset token services sign, verify, and hash deterministically', () => {
    const token = signAccessToken({ _id: '507f1f77bcf86cd799439011', role: 'tourist' });
    const decoded = verifyAccessToken(token);
    assert.equal(decoded.id, '507f1f77bcf86cd799439011');
    assert.equal(decoded.role, 'tourist');

    const { rawToken, hashedToken, expiresAt } = generateResetToken();
    assert.equal(hashToken(rawToken), hashedToken);
    assert.ok(expiresAt > new Date());
  });

  test('Booking date normalization calculates exact UTC nights and rejects invalid ranges', () => {
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    const fourDaysLater = new Date(Date.now() + 4 * 86400000).toISOString().split('T')[0];

    const range = normalizeDateRange(tomorrow, fourDaysLater);
    assert.equal(range.nights, 3);

    assert.throws(() => normalizeDateRange(fourDaysLater, tomorrow), /at least 1 night/);
    assert.throws(() => normalizeDateRange('2020-01-01', tomorrow), /cannot be in the past/);
    assert.match(generateBookingCode('CEH'), /^CEH-/);
  });

  test('Country-wise phone validation enforces digits-only and country lengths', () => {
    const lkValid = validateAndFormatCountryPhone('Sri Lanka', '771234567');
    assert.equal(lkValid.valid, true);
    assert.equal(lkValid.e164, '+94771234567');

    const lkLeadingZero = validateAndFormatCountryPhone('Sri Lanka', '0771234567');
    assert.equal(lkLeadingZero.valid, true);
    assert.equal(lkLeadingZero.e164, '+94771234567');

    const nonNumeric = validateAndFormatCountryPhone('Sri Lanka', '77abc4567');
    assert.equal(nonNumeric.valid, false);

    const ukShort = validateAndFormatCountryPhone('United Kingdom', '770090');
    assert.equal(ukShort.valid, false);

    const ukValid = validateAndFormatCountryPhone('United Kingdom', '7700900123');
    assert.equal(ukValid.valid, true);
    assert.equal(ukValid.e164, '+447700900123');
  });

  test('POST /api/auth/register rejects non-numeric phone and weak password', async () => {
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Kasun Perera',
        email: 'kasun@gmail.com',
        country: 'Sri Lanka',
        phone: '077-ABC-123',
        password: 'weak',
        role: 'tourist',
      }),
    });
    assert.equal(res.status, 400);
  });

  test('Verification email HTML includes Ceylon Escape branding, role badge, and 6-digit code', () => {
    const html = buildVerificationEmailHtml({
      fullName: 'Kasun Perera',
      role: 'hotel',
      code: '482913',
    });
    assert.match(html, /Ceylon Escape/);
    assert.match(html, /Hotel Owner Partner/);
    assert.match(html, /482913/);
  });

  test('Cache middleware serves HIT on repeat GET and clears on invalidation', () => {
    invalidateCache();
    const middleware = cacheResponse({ ttlSeconds: 30, swrSeconds: 60 });

    const createMockRes = () => {
      const headers = {};
      return {
        statusCode: 200,
        headersSent: false,
        headers,
        body: null,
        setHeader(k, v) {
          headers[k] = v;
        },
        status(code) {
          this.statusCode = code;
          return this;
        },
        json(payload) {
          this.body = payload;
          return this;
        },
        end() {
          return this;
        },
      };
    };

    const req = { method: 'GET', originalUrl: '/api/destinations?fields=summary', headers: {} };
    const res1 = createMockRes();
    let nextCalled = 0;
    middleware(req, res1, () => {
      nextCalled += 1;
      res1.json({ success: true, data: { items: [{ name: 'Sigiriya' }] } });
    });
    assert.equal(nextCalled, 1);
    assert.equal(res1.headers['X-Cache'], 'MISS');

    const res2 = createMockRes();
    middleware(req, res2, () => {
      nextCalled += 1;
    });
    assert.equal(nextCalled, 1);
    assert.equal(res2.headers['X-Cache'], 'HIT');
    assert.deepEqual(res2.body, { success: true, data: { items: [{ name: 'Sigiriya' }] } });

    invalidateCache(['/api/destinations']);
    const res3 = createMockRes();
    middleware(req, res3, () => {
      nextCalled += 1;
      res3.json({ success: true, data: { items: [{ name: 'Ella' }] } });
    });
    assert.equal(nextCalled, 2);
    assert.equal(res3.headers['X-Cache'], 'MISS');
  });
});
