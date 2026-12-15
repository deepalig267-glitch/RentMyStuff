const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');

const app = require('../app');
const User = require('../models/User');
const Item = require('../models/Item');
const RentalRequest = require('../models/RentalRequest');
const env = require('../config/env');

const addDaysIso = (days) => {
  const now = new Date();
  const utc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + days));
  return utc.toISOString().slice(0, 10);
};

// Tiny valid 1x1 PNG buffer for Multer upload tests
const TINY_PNG_BUFFER = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64'
);

describe('Rent My Stuff Full-Stack API Integration Tests', () => {
  let mongoServer;
  let ownerToken;
  let renter1Token;
  let renter2Token;
  let adminToken;
  let ownerId;
  let renter1Id;
  let createdItemId;
  let secondItemId;
  let rental1Id;
  let rental2Id;
  let rental3Id;

  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());

    await User.create({
      name: 'Admin User',
      email: env.adminEmail,
      phone: '9000000000',
      password: env.adminPassword,
      city: 'Bengaluru',
      address: 'Admin HQ',
      role: 'admin',
    });
  });

  after(async () => {
    // Clean up any test-uploaded files
    const items = await Item.find({});
    for (const item of items) {
      for (const img of item.images) {
        if (img.startsWith('/uploads/item-')) {
          const full = path.resolve(__dirname, '../uploads', path.basename(img));
          if (fs.existsSync(full)) fs.unlinkSync(full);
        }
      }
    }
    await mongoose.disconnect();
    if (mongoServer) await mongoServer.stop();
  });

  it('GET /api/health reports running server and connected MongoDB', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.server.status, 'running');
    assert.equal(res.body.database.status, 'connected');
  });

  describe('Authentication & Authorization', () => {
    it('1. Registers users cleanly and hashes passwords', async () => {
      const res1 = await request(app).post('/api/auth/register').send({
        name: 'Owner One',
        email: 'owner1@test.com',
        phone: '9876543210',
        password: 'Password123',
        confirmPassword: 'Password123',
        city: 'Bengaluru',
        address: 'Indiranagar, Bengaluru',
      });
      assert.equal(res1.status, 201);
      assert.ok(res1.body.token);
      assert.equal(res1.body.user.role, 'user');
      assert.equal(res1.body.user.password, undefined);
      ownerToken = res1.body.token;
      ownerId = res1.body.user._id;

      const res2 = await request(app).post('/api/auth/register').send({
        name: 'Renter One',
        email: 'renter1@test.com',
        phone: '9876500001',
        password: 'Password123',
        confirmPassword: 'Password123',
        city: 'Mumbai',
        address: 'Bandra, Mumbai',
      });
      assert.equal(res2.status, 201);
      renter1Token = res2.body.token;
      renter1Id = res2.body.user._id;

      const res3 = await request(app).post('/api/auth/register').send({
        name: 'Renter Two',
        email: 'renter2@test.com',
        phone: '9876500002',
        password: 'Password123',
        confirmPassword: 'Password123',
        city: 'Pune',
        address: 'Koregaon Park, Pune',
      });
      assert.equal(res3.status, 201);
      renter2Token = res3.body.token;
    });

    it('2. Rejects duplicate email registration', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Duplicate Owner',
        email: 'owner1@test.com',
        phone: '9876543219',
        password: 'Password123',
        confirmPassword: 'Password123',
        city: 'Bengaluru',
        address: 'Koramangala',
      });
      assert.equal(res.status, 409);
      assert.equal(res.body.success, false);
      assert.equal(res.body.message, 'An account with this email address already exists.');
    });

    it('2b. Allows CORS preflight and POST from frontend origins (5173 & 3000)', async () => {
      for (const origin of ['http://localhost:5173', 'http://localhost:3000']) {
        const preflight = await request(app)
          .options('/api/auth/register')
          .set('Origin', origin)
          .set('Access-Control-Request-Method', 'POST')
          .set('Access-Control-Request-Headers', 'Content-Type, Authorization');
        assert.equal(preflight.status, 204);
        assert.equal(preflight.headers['access-control-allow-origin'], origin);
        assert.match(preflight.headers['access-control-allow-methods'] || '', /POST/);
        assert.match(preflight.headers['access-control-allow-headers'] || '', /Content-Type/i);
      }
    });

    it('3. Logs in valid user and rejects invalid credentials', async () => {
      const badRes = await request(app).post('/api/auth/login').send({
        email: 'owner1@test.com',
        password: 'WrongPassword',
      });
      assert.equal(badRes.status, 401);

      const goodRes = await request(app).post('/api/auth/login').send({
        email: 'owner1@test.com',
        password: 'Password123',
      });
      assert.equal(goodRes.status, 200);
      assert.ok(goodRes.body.token);
    });

    it('4. Protects private routes and supports profile update', async () => {
      const unauth = await request(app).get('/api/auth/me');
      assert.equal(unauth.status, 401);

      const me = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${ownerToken}`);
      assert.equal(me.status, 200);
      assert.equal(me.body.user.email, 'owner1@test.com');

      const upd = await request(app)
        .put('/api/users/profile')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ city: 'Bengaluru Urban', phone: '9876543211' });
      assert.equal(upd.status, 200);
      assert.equal(upd.body.user.city, 'Bengaluru Urban');
    });
  });

  describe('Item Management, Image Upload & Search/Filters', () => {
    it('5. Creates item with multiple uploaded PNG images', async () => {
      const res = await request(app)
        .post('/api/items')
        .set('Authorization', `Bearer ${ownerToken}`)
        .field('title', 'Sony DSLR Camera Kit')
        .field('description', 'Full frame camera with tripod and 50mm prime lens for weekend shoots.')
        .field('category', 'Cameras & Photography')
        .field('condition', 'Like New')
        .field('pricePerDay', '500')
        .field('securityDeposit', '1500')
        .field('city', 'Bengaluru')
        .field('location', 'Indiranagar 100ft Rd')
        .field('ownerContact', '9876543211')
        .field('availableFrom', addDaysIso(0))
        .field('availableUntil', addDaysIso(60))
        .attach('images', TINY_PNG_BUFFER, 'cam1.png')
        .attach('images', TINY_PNG_BUFFER, 'cam2.png');

      assert.equal(res.status, 201);
      assert.equal(res.body.item.images.length, 2);
      assert.ok(res.body.item.images[0].startsWith('/uploads/item-'));
      createdItemId = res.body.item._id;
    });

    it('6. Rejects invalid non-image file upload', async () => {
      const res = await request(app)
        .post('/api/items')
        .set('Authorization', `Bearer ${ownerToken}`)
        .field('title', 'Invalid Upload Item')
        .field('description', 'Testing file type validation for non-image upload.')
        .field('category', 'Electronics')
        .field('condition', 'Good')
        .field('pricePerDay', '100')
        .field('city', 'Pune')
        .field('location', 'Baner')
        .field('availableFrom', addDaysIso(0))
        .field('availableUntil', addDaysIso(30))
        .attach('images', Buffer.from('not an image'), 'malicious.txt');

      assert.equal(res.status, 400);
    });

    it('7. Edits item and blocks unauthorized user from editing', async () => {
      const unauthEdit = await request(app)
        .put(`/api/items/${createdItemId}`)
        .set('Authorization', `Bearer ${renter1Token}`)
        .send({ title: 'Hacked Title' });
      assert.equal(unauthEdit.status, 403);

      const authEdit = await request(app)
        .put(`/api/items/${createdItemId}`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ pricePerDay: 600, title: 'Sony DSLR Camera Pro Kit' });
      assert.equal(authEdit.status, 200);
      assert.equal(authEdit.body.item.pricePerDay, 600);
    });

    it('8. Supports backend search, category, city, price range, sorting, and pagination', async () => {
      const secondRes = await request(app)
        .post('/api/items')
        .set('Authorization', `Bearer ${renter1Token}`)
        .field('title', 'Casio Scientific Calculator')
        .field('description', 'Engineering calculator ready for semester exams in Mumbai.')
        .field('category', 'Electronics')
        .field('condition', 'New')
        .field('pricePerDay', '50')
        .field('securityDeposit', '100')
        .field('city', 'Mumbai')
        .field('location', 'Bandra West')
        .field('availableFrom', addDaysIso(0))
        .field('availableUntil', addDaysIso(45));
      assert.equal(secondRes.status, 201);
      secondItemId = secondRes.body.item._id;

      const byCategory = await request(app).get('/api/items?category=Cameras%20%26%20Photography');
      assert.equal(byCategory.status, 200);
      assert.equal(byCategory.body.items.length, 1);

      const byCity = await request(app).get('/api/items?city=Mumbai');
      assert.equal(byCity.status, 200);
      assert.equal(byCity.body.items.length, 1);
      assert.equal(byCity.body.items[0].title, 'Casio Scientific Calculator');

      const byPriceAndSort = await request(app).get('/api/items?minPrice=100&maxPrice=700&sort=lowest');
      assert.equal(byPriceAndSort.status, 200);
      assert.equal(byPriceAndSort.body.items.length, 1);
      assert.equal(byPriceAndSort.body.items[0]._id, createdItemId);

      const byKeyword = await request(app).get('/api/items?search=Calculator');
      assert.equal(byKeyword.status, 200);
      assert.equal(byKeyword.body.items.length, 1);
    });

    it('9. Gates owner contact details until booking is accepted', async () => {
      const publicDetail = await request(app).get(`/api/items/${createdItemId}`);
      assert.equal(publicDetail.status, 200);
      assert.equal(publicDetail.body.item.canViewContact, false);
      assert.equal(publicDetail.body.item.ownerContact, null);
      assert.equal(publicDetail.body.item.owner.phone, undefined);
    });
  });

  describe('Rental Request Workflow & Conflict Prevention', () => {
    it('10. Prevents owner from renting own item, past dates, and invalid date ranges', async () => {
      const ownRes = await request(app)
        .post('/api/rentals')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          itemId: createdItemId,
          startDate: addDaysIso(2),
          endDate: addDaysIso(5),
        });
      assert.equal(ownRes.status, 400);

      const pastRes = await request(app)
        .post('/api/rentals')
        .set('Authorization', `Bearer ${renter1Token}`)
        .send({
          itemId: createdItemId,
          startDate: addDaysIso(-2),
          endDate: addDaysIso(3),
        });
      assert.equal(pastRes.status, 400);

      const badRangeRes = await request(app)
        .post('/api/rentals')
        .set('Authorization', `Bearer ${renter1Token}`)
        .send({
          itemId: createdItemId,
          startDate: addDaysIso(5),
          endDate: addDaysIso(5),
        });
      assert.equal(badRangeRes.status, 400);

      const outOfWindowRes = await request(app)
        .post('/api/rentals')
        .set('Authorization', `Bearer ${renter1Token}`)
        .send({
          itemId: createdItemId,
          startDate: addDaysIso(50),
          endDate: addDaysIso(70),
        });
      assert.equal(outOfWindowRes.status, 400);
    });

    it('11. Submits rental request with accurate server-side cost calculation and allows competing pending requests', async () => {
      const req1 = await request(app)
        .post('/api/rentals')
        .set('Authorization', `Bearer ${renter1Token}`)
        .send({
          itemId: createdItemId,
          startDate: addDaysIso(5),
          endDate: addDaysIso(10),
          message: 'Need camera for 5-day trip',
        });
      assert.equal(req1.status, 201);
      assert.equal(req1.body.rental.totalDays, 5);
      assert.equal(req1.body.rental.rentalAmount, 3000); // 5 * 600
      assert.equal(req1.body.rental.securityDeposit, 1500);
      assert.equal(req1.body.rental.totalEstimatedAmount, 4500);
      assert.equal(req1.body.rental.status, 'Pending');
      rental1Id = req1.body.rental._id;

      // Duplicate overlapping request from same renter should be blocked
      const dupReq = await request(app)
        .post('/api/rentals')
        .set('Authorization', `Bearer ${renter1Token}`)
        .send({
          itemId: createdItemId,
          startDate: addDaysIso(6),
          endDate: addDaysIso(9),
        });
      assert.equal(dupReq.status, 409);

      // Different renter CAN submit pending request on overlapping dates before acceptance
      const req2 = await request(app)
        .post('/api/rentals')
        .set('Authorization', `Bearer ${renter2Token}`)
        .send({
          itemId: createdItemId,
          startDate: addDaysIso(7),
          endDate: addDaysIso(12),
          message: 'Competing booking request',
        });
      assert.equal(req2.status, 201);
      rental2Id = req2.body.rental._id;

      // Another request from renter2 to test cancellation
      const req3 = await request(app)
        .post('/api/rentals')
        .set('Authorization', `Bearer ${renter2Token}`)
        .send({
          itemId: createdItemId,
          startDate: addDaysIso(20),
          endDate: addDaysIso(22),
          message: 'Might cancel this',
        });
      assert.equal(req3.status, 201);
      rental3Id = req3.body.rental._id;
    });

    it('12. Renter cancels pending request and owner rejects/accepts with conflict prevention', async () => {
      const cancelRes = await request(app)
        .put(`/api/rentals/${rental3Id}/cancel`)
        .set('Authorization', `Bearer ${renter2Token}`);
      assert.equal(cancelRes.status, 200);
      assert.equal(cancelRes.body.rental.status, 'Cancelled');

      const acceptRes = await request(app)
        .put(`/api/rentals/${rental1Id}/accept`)
        .set('Authorization', `Bearer ${ownerToken}`);
      assert.equal(acceptRes.status, 200);
      assert.equal(acceptRes.body.rental.status, 'Accepted');

      // Item should now be Reserved and contact unlocked for renter1
      const detailAfterAccept = await request(app)
        .get(`/api/items/${createdItemId}`)
        .set('Authorization', `Bearer ${renter1Token}`);
      assert.equal(detailAfterAccept.body.item.status, 'Reserved');
      assert.equal(detailAfterAccept.body.item.canViewContact, true);
      assert.equal(detailAfterAccept.body.item.ownerContact, '9876543211');

      // Overlapping pending request rental2 MUST fail acceptance with 409
      const conflictAccept = await request(app)
        .put(`/api/rentals/${rental2Id}/accept`)
        .set('Authorization', `Bearer ${ownerToken}`);
      assert.equal(conflictAccept.status, 409);

      // Owner rejects the conflicting pending request
      const rejectRes = await request(app)
        .put(`/api/rentals/${rental2Id}/reject`)
        .set('Authorization', `Bearer ${ownerToken}`);
      assert.equal(rejectRes.status, 200);
      assert.equal(rejectRes.body.rental.status, 'Rejected');

      // New request overlapping accepted dates MUST fail with 409
      const blockedNewReq = await request(app)
        .post('/api/rentals')
        .set('Authorization', `Bearer ${renter2Token}`)
        .send({
          itemId: createdItemId,
          startDate: addDaysIso(8),
          endDate: addDaysIso(11),
        });
      assert.equal(blockedNewReq.status, 409);
    });

    it('13. Marks rental as Rented and then Completed, restoring item availability', async () => {
      // Cannot delete item while Accepted/Rented booking exists
      const blockDelete = await request(app)
        .delete(`/api/items/${createdItemId}`)
        .set('Authorization', `Bearer ${ownerToken}`);
      assert.equal(blockDelete.status, 400);

      const rentedRes = await request(app)
        .put(`/api/rentals/${rental1Id}/mark-rented`)
        .set('Authorization', `Bearer ${ownerToken}`);
      assert.equal(rentedRes.status, 200);
      assert.equal(rentedRes.body.rental.status, 'Rented');

      let itemCheck = await Item.findById(createdItemId);
      assert.equal(itemCheck.status, 'Rented');

      const completeRes = await request(app)
        .put(`/api/rentals/${rental1Id}/complete`)
        .set('Authorization', `Bearer ${ownerToken}`);
      assert.equal(completeRes.status, 200);
      assert.equal(completeRes.body.rental.status, 'Completed');

      itemCheck = await Item.findById(createdItemId);
      assert.equal(itemCheck.status, 'Available');

      // Owner can update item availability status manually
      const availRes = await request(app)
        .patch(`/api/items/${createdItemId}/availability`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ status: 'Unavailable' });
      assert.equal(availRes.status, 200);
      assert.equal(availRes.body.item.status, 'Unavailable');

      // History visible to renter and owner
      const myReqRes = await request(app)
        .get('/api/rentals/my-requests')
        .set('Authorization', `Bearer ${renter1Token}`);
      assert.equal(myReqRes.status, 200);
      assert.equal(myReqRes.body.requests[0].status, 'Completed');

      const receivedRes = await request(app)
        .get('/api/rentals/received')
        .set('Authorization', `Bearer ${ownerToken}`);
      assert.equal(receivedRes.status, 200);
      assert.equal(receivedRes.body.requests.length, 3);
    });
  });

  describe('Admin & Contact Endpoints', () => {
    it('14. Blocks non-admin users from admin APIs and allows admin management', async () => {
      const forbidden = await request(app)
        .get('/api/admin/dashboard')
        .set('Authorization', `Bearer ${ownerToken}`);
      assert.equal(forbidden.status, 403);

      const adminLogin = await request(app).post('/api/auth/login').send({
        email: env.adminEmail,
        password: env.adminPassword,
      });
      assert.equal(adminLogin.status, 200);
      adminToken = adminLogin.body.token;

      const dash = await request(app)
        .get('/api/admin/dashboard')
        .set('Authorization', `Bearer ${adminToken}`);
      assert.equal(dash.status, 200);
      assert.equal(dash.body.stats.totalUsers, 3);
      assert.equal(dash.body.stats.completedRentals, 1);

      const usersRes = await request(app)
        .get('/api/admin/users')
        .set('Authorization', `Bearer ${adminToken}`);
      assert.equal(usersRes.status, 200);
      assert.equal(usersRes.body.users.length, 4);

      const itemsRes = await request(app)
        .get('/api/admin/items')
        .set('Authorization', `Bearer ${adminToken}`);
      assert.equal(itemsRes.status, 200);
      assert.equal(itemsRes.body.items.length, 2);

      const rentalsRes = await request(app)
        .get('/api/admin/rentals')
        .set('Authorization', `Bearer ${adminToken}`);
      assert.equal(rentalsRes.status, 200);
      assert.equal(rentalsRes.body.rentals.length, 3);

      const delItem = await request(app)
        .delete(`/api/admin/items/${secondItemId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      assert.equal(delItem.status, 200);
    });

    it('15. Submits contact form message cleanly', async () => {
      const res = await request(app).post('/api/contact').send({
        name: 'Test Visitor',
        email: 'visitor@test.com',
        subject: 'Question about security deposits',
        message: 'How are security deposits handled when renting electronics?',
      });
      assert.equal(res.status, 201);
      assert.equal(res.body.success, true);
    });
  });
});
