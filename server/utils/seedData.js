const fs = require('fs');
const path = require('path');
const User = require('../models/User');
const Item = require('../models/Item');
const RentalRequest = require('../models/RentalRequest');
const env = require('../config/env');
const { uploadsDir } = require('../config/multer');
const { getTodayUtc } = require('./dateUtils');

const addDays = (date, days) => {
  const copy = new Date(date.getTime());
  copy.setUTCDate(copy.getUTCDate() + days);
  return copy;
};

const CATEGORY_VISUALS = {
  'Books & Study Materials': { bg: '#E8F1F8', accent: '#1D3557', badge: '#F4A261', label: 'BOOKS & STUDY' },
  Electronics: { bg: '#EDF2F7', accent: '#1D3557', badge: '#2A9D8F', label: 'ELECTRONICS' },
  'Cameras & Photography': { bg: '#FFF4E6', accent: '#1D3557', badge: '#E76F51', label: 'CAMERAS & GEAR' },
  Bicycles: { bg: '#E6F7F4', accent: '#1D3557', badge: '#2A9D8F', label: 'BICYCLES' },
  'Sports Equipment': { bg: '#F0F4FF', accent: '#1D3557', badge: '#F4A261', label: 'SPORTS GEAR' },
  'Musical Instruments': { bg: '#FDF0F6', accent: '#1D3557', badge: '#E76F51', label: 'MUSICAL' },
  Furniture: { bg: '#F7F3EB', accent: '#1D3557', badge: '#E9C46A', label: 'FURNITURE' },
  'Home Appliances': { bg: '#EEF6FF', accent: '#1D3557', badge: '#457B9D', label: 'APPLIANCES' },
  'Other Items': { bg: '#F3F4F6', accent: '#1D3557', badge: '#F4A261', label: 'EVERYDAY GEAR' },
};

const escapeXml = (str) =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const ensureSampleImage = (slug, title, category, pricePerDay) => {
  const samplesDir = path.join(uploadsDir, 'samples');
  if (!fs.existsSync(samplesDir)) {
    fs.mkdirSync(samplesDir, { recursive: true });
  }

  const filename = `${slug}.svg`;
  const filePath = path.join(samplesDir, filename);
  const visual = CATEGORY_VISUALS[category] || CATEGORY_VISUALS['Other Items'];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="540" viewBox="0 0 800 540">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${visual.bg}"/>
      <stop offset="100%" stop-color="#FFFFFF"/>
    </linearGradient>
  </defs>
  <rect width="800" height="540" rx="24" fill="url(#g)"/>
  <circle cx="670" cy="110" r="95" fill="${visual.badge}" fill-opacity="0.16"/>
  <circle cx="130" cy="430" r="120" fill="${visual.accent}" fill-opacity="0.08"/>
  <rect x="56" y="56" width="210" height="36" rx="18" fill="${visual.accent}"/>
  <text x="161" y="79" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="700" fill="#FFFFFF" letter-spacing="1">${escapeXml(visual.label)}</text>
  <rect x="56" y="135" width="688" height="250" rx="20" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="2"/>
  <rect x="92" y="178" width="96" height="96" rx="22" fill="${visual.badge}" fill-opacity="0.22"/>
  <path d="M118 226h44M140 204v44" stroke="${visual.accent}" stroke-width="6" stroke-linecap="round"/>
  <text x="220" y="218" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="700" fill="#1D3557">${escapeXml(title.slice(0, 34))}</text>
  <text x="220" y="256" font-family="Segoe UI, Arial, sans-serif" font-size="18" fill="#4A5568">Verified Community Listing • Rent My Stuff</text>
  <rect x="220" y="286" width="175" height="44" rx="10" fill="#1D3557"/>
  <text x="307" y="314" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="700" fill="#FFFFFF">INR ${pricePerDay} / day</text>
  <text x="56" y="458" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="600" fill="#4A5568">Quality checked • Flexible dates • Local pickup</text>
</svg>`;

  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, svg, 'utf8');
  }
  return `/uploads/samples/${filename}`;
};

const seedDatabase = async ({ force = false } = {}) => {
  const existingCount = await User.countDocuments();
  if (existingCount > 0 && !force) {
    return { skipped: true, reason: 'Database already contains records.' };
  }

  if (force) {
    await Promise.all([
      RentalRequest.deleteMany({}),
      Item.deleteMany({}),
      User.deleteMany({}),
    ]);
  }

  const adminUser = await User.create({
    name: 'Platform Admin',
    email: env.adminEmail,
    phone: '9800000000',
    password: env.adminPassword,
    city: 'Bengaluru',
    address: 'MG Road Tech Park, Bengaluru',
    role: 'admin',
  });

  const sampleUsers = await User.create([
    {
      name: 'Aarav Sharma',
      email: 'aarav@rentmystuff.local',
      phone: '9876543210',
      password: 'Password@123',
      city: 'Bengaluru',
      address: '14th Main, Indiranagar, Bengaluru',
      role: 'user',
    },
    {
      name: 'Priya Nair',
      email: 'priya@rentmystuff.local',
      phone: '9822334455',
      password: 'Password@123',
      city: 'Mumbai',
      address: 'Pali Hill, Bandra West, Mumbai',
      role: 'user',
    },
    {
      name: 'Rohan Verma',
      email: 'rohan@rentmystuff.local',
      phone: '9911223344',
      password: 'Password@123',
      city: 'Pune',
      address: 'Lane 7, Koregaon Park, Pune',
      role: 'user',
    },
  ]);

  const [aarav, priya, rohan] = sampleUsers;
  const today = getTodayUtc();
  const availStart = today;
  const availEnd = addDays(today, 90);

  const itemsBlueprint = [
    {
      slug: 'sony-alpha-a7iii',
      title: 'Sony Alpha A7 III Mirrorless Camera Kit',
      description: 'Full-frame 24.2MP mirrorless camera with 28-70mm lens, two batteries, and padded camera bag. Ideal for weddings, short films, and travel photography.',
      category: 'Cameras & Photography',
      condition: 'Like New',
      pricePerDay: 950,
      securityDeposit: 3000,
      city: 'Bengaluru',
      location: 'Indiranagar 100ft Road, Bengaluru',
      owner: aarav._id,
      ownerContact: aarav.phone,
    },
    {
      slug: 'canon-eos-r50',
      title: 'Canon EOS R50 Content Creator Kit',
      description: 'Lightweight 4K vlogging camera with flip screen, shotgun mic, and tabletop tripod. Great for YouTube shoots and college events.',
      category: 'Cameras & Photography',
      condition: 'New',
      pricePerDay: 650,
      securityDeposit: 2000,
      city: 'Mumbai',
      location: 'Bandra West, Mumbai',
      owner: priya._id,
      ownerContact: priya.phone,
    },
    {
      slug: 'dji-ronin-gimbal',
      title: 'DJI RS 3 Mini 3-Axis Camera Gimbal',
      description: 'Compact stabilized gimbal supporting mirrorless cameras up to 2kg. Includes quick-release plate and USB-C charging cable.',
      category: 'Cameras & Photography',
      condition: 'Good',
      pricePerDay: 450,
      securityDeposit: 1200,
      city: 'Pune',
      location: 'Koregaon Park, Pune',
      owner: rohan._id,
      ownerContact: rohan.phone,
    },
    {
      slug: 'macbook-pro-m2',
      title: 'Apple MacBook Pro 14-inch M2 Pro',
      description: '16GB RAM, 512GB SSD MacBook Pro in mint condition. Perfect for hackathons, video editing sprints, or temporary remote work.',
      category: 'Electronics',
      condition: 'Like New',
      pricePerDay: 850,
      securityDeposit: 4000,
      city: 'Bengaluru',
      location: 'Koramangala 4th Block, Bengaluru',
      owner: aarav._id,
      ownerContact: aarav.phone,
    },
    {
      slug: 'casio-fx991ex-calc',
      title: 'Casio FX-991EX ClassWiz Scientific Calculator',
      description: '552-function non-programmable scientific calculator permitted in university and engineering semester exams.',
      category: 'Electronics',
      condition: 'Like New',
      pricePerDay: 40,
      securityDeposit: 150,
      city: 'Pune',
      location: 'Shivajinagar FC Road, Pune',
      owner: rohan._id,
      ownerContact: rohan.phone,
    },
    {
      slug: 'epson-hd-projector',
      title: 'Epson Full HD Home & Presentation Projector',
      description: '3400 lumens crisp 1080p projector with HDMI cable and portable carrying sleeve for movie nights or workshops.',
      category: 'Electronics',
      condition: 'Good',
      pricePerDay: 550,
      securityDeposit: 1500,
      city: 'Mumbai',
      location: 'Andheri West, Mumbai',
      owner: priya._id,
      ownerContact: priya.phone,
    },
    {
      slug: 'clrs-algorithms-book',
      title: 'Introduction to Algorithms (CLRS 4th Ed) + GATE Set',
      description: 'Clean hardcover edition with zero pen markings, bundled with computer networks and OS quick revision notes.',
      category: 'Books & Study Materials',
      condition: 'Like New',
      pricePerDay: 35,
      securityDeposit: 200,
      city: 'Bengaluru',
      location: 'Jayanagar 3rd Block, Bengaluru',
      owner: aarav._id,
      ownerContact: aarav.phone,
    },
    {
      slug: 'engineering-drawing-kit',
      title: 'Complete Engineering Drawing Board & Drafter Set',
      description: 'A2 drawing board, mini drafter, compass box, and French curves. Ideal for first-year architecture and engineering students.',
      category: 'Books & Study Materials',
      condition: 'Good',
      pricePerDay: 60,
      securityDeposit: 250,
      city: 'Pune',
      location: 'Kothrud Paud Road, Pune',
      owner: rohan._id,
      ownerContact: rohan.phone,
    },
    {
      slug: 'trek-marlin-bicycle',
      title: 'Trek Marlin 6 29-inch Mountain Bicycle',
      description: 'Hydraulic disc brakes, 2x8 Shimano drivetrain, helmet and heavy-duty U-lock included. Serviced recently for weekend trail rides.',
      category: 'Bicycles',
      condition: 'Good',
      pricePerDay: 300,
      securityDeposit: 1000,
      city: 'Bengaluru',
      location: 'Indiranagar Metro Station, Bengaluru',
      owner: aarav._id,
      ownerContact: aarav.phone,
    },
    {
      slug: 'firefox-hybrid-cycle',
      title: 'Firefox Road Runner Pro City Hybrid Cycle',
      description: 'Lightweight alloy frame hybrid bike with mudguards, bottle cage, and front LED light for daily commutes or coastal rides.',
      category: 'Bicycles',
      condition: 'Like New',
      pricePerDay: 220,
      securityDeposit: 800,
      city: 'Mumbai',
      location: 'Carter Road, Bandra, Mumbai',
      owner: priya._id,
      ownerContact: priya.phone,
    },
    {
      slug: 'yonex-badminton-kit',
      title: 'Yonex Astrox Badminton Set (2 Rackets + Net)',
      description: 'Two graphite rackets with fresh grips, tube of feather shuttlecocks, and portable court net in a full-size carry bag.',
      category: 'Sports Equipment',
      condition: 'Like New',
      pricePerDay: 150,
      securityDeposit: 400,
      city: 'Mumbai',
      location: 'Powai Hiranandani, Mumbai',
      owner: priya._id,
      ownerContact: priya.phone,
    },
    {
      slug: 'quechua-camping-tent',
      title: 'Quechua 4-Person Waterproof Camping Tent',
      description: 'Easy-pitch 4-person dome tent with rainfly, 2 sleeping bags, and rechargeable camp lantern.',
      category: 'Sports Equipment',
      condition: 'Good',
      pricePerDay: 350,
      securityDeposit: 900,
      city: 'Pune',
      location: 'Viman Nagar, Pune',
      owner: rohan._id,
      ownerContact: rohan.phone,
    },
    {
      slug: 'fender-acoustic-guitar',
      title: 'Fender CD-60S Acoustic Guitar with Padded Gig Bag',
      description: 'Solid spruce top dreadnought acoustic guitar with warm tone. Includes capo, strap, spare strings, and clip-on tuner.',
      category: 'Musical Instruments',
      condition: 'Like New',
      pricePerDay: 200,
      securityDeposit: 700,
      city: 'Bengaluru',
      location: 'HSR Layout Sector 2, Bengaluru',
      owner: aarav._id,
      ownerContact: aarav.phone,
    },
    {
      slug: 'yamaha-psr-keyboard',
      title: 'Yamaha PSR-E473 61-Key Portable Keyboard',
      description: 'Touch-sensitive 61-key synthesizer keyboard with X-stand, sustain pedal, and adapter for practice or live gigs.',
      category: 'Musical Instruments',
      condition: 'New',
      pricePerDay: 320,
      securityDeposit: 1200,
      city: 'Mumbai',
      location: 'Dadar West, Mumbai',
      owner: priya._id,
      ownerContact: priya.phone,
    },
    {
      slug: 'ergonomic-office-chair',
      title: 'Featherlite Liberate High-Back Ergonomic Mesh Chair',
      description: 'Adjustable lumbar support, breathable mesh back, and 3D armrests. Ideal for short-term work-from-home setups.',
      category: 'Furniture',
      condition: 'Good',
      pricePerDay: 120,
      securityDeposit: 500,
      city: 'Bengaluru',
      location: 'Whitefield ITPL Road, Bengaluru',
      owner: aarav._id,
      ownerContact: aarav.phone,
    },
    {
      slug: 'foldable-study-desk',
      title: 'Solid Wood Foldable Study & Laptop Desk',
      description: 'Compact 4ft x 2ft wooden study table that folds flat for easy transport in any hatchback.',
      category: 'Furniture',
      condition: 'Fair',
      pricePerDay: 80,
      securityDeposit: 300,
      city: 'Pune',
      location: 'Aundh ITI Road, Pune',
      owner: rohan._id,
      ownerContact: rohan.phone,
    },
    {
      slug: 'karcher-pressure-washer',
      title: 'Karcher K2 High-Pressure Car & Patio Washer',
      description: 'Compact 110-bar pressure washer with dirt blaster nozzle and 5m hose for deep cleaning balconies, bikes, and cars.',
      category: 'Home Appliances',
      condition: 'Good',
      pricePerDay: 280,
      securityDeposit: 800,
      city: 'Mumbai',
      location: 'Goregaon East, Mumbai',
      owner: priya._id,
      ownerContact: priya.phone,
    },
    {
      slug: 'dyson-v8-vacuum',
      title: 'Cordless Stick Vacuum Cleaner with Pet Brush',
      description: 'Strong suction cordless vacuum with crevice tool and motorized brush head for weekend apartment deep cleaning.',
      category: 'Home Appliances',
      condition: 'Like New',
      pricePerDay: 240,
      securityDeposit: 750,
      city: 'Bengaluru',
      location: 'Malleshwaram 8th Cross, Bengaluru',
      owner: aarav._id,
      ownerContact: aarav.phone,
    },
    {
      slug: 'bosch-cordless-drill',
      title: 'Bosch 12V Cordless Drill & 40-Piece Bit Kit',
      description: 'Lithium-ion hammer drill driver with masonry, wood, and screwdriver bits in a rugged carrying case.',
      category: 'Other Items',
      condition: 'Like New',
      pricePerDay: 140,
      securityDeposit: 400,
      city: 'Pune',
      location: 'Baner High Street, Pune',
      owner: rohan._id,
      ownerContact: rohan.phone,
    },
    {
      slug: 'american-tourister-luggage',
      title: 'Hard-Shell 75cm Travel Suitcase Set (2 Bags)',
      description: 'TSA-lock spinner suitcases (cabin + check-in size) in slate blue for vacations or international trips.',
      category: 'Other Items',
      condition: 'Good',
      pricePerDay: 110,
      securityDeposit: 400,
      city: 'Mumbai',
      location: 'Lower Parel, Mumbai',
      owner: priya._id,
      ownerContact: priya.phone,
    },
  ];

  const itemsToInsert = itemsBlueprint.map((item) => {
    const imgPath = ensureSampleImage(item.slug, item.title, item.category, item.pricePerDay);
    return {
      title: item.title,
      description: item.description,
      category: item.category,
      condition: item.condition,
      images: [imgPath],
      pricePerDay: item.pricePerDay,
      securityDeposit: item.securityDeposit,
      city: item.city,
      location: item.location,
      ownerContact: item.ownerContact,
      owner: item.owner,
      availableFrom: availStart,
      availableUntil: availEnd,
      status: 'Available',
    };
  });

  const createdItems = await Item.insertMany(itemsToInsert);

  // Create a couple of realistic sample rental requests (Pending & Completed)
  const completedItem = createdItems[4]; // Casio Calculator (owner: rohan)
  const pendingItem = createdItems[0]; // Sony Alpha (owner: aarav)

  await RentalRequest.create([
    {
      item: completedItem._id,
      owner: rohan._id,
      renter: aarav._id,
      startDate: addDays(today, -10),
      endDate: addDays(today, -6),
      totalDays: 4,
      pricePerDay: completedItem.pricePerDay,
      rentalAmount: 4 * completedItem.pricePerDay,
      securityDeposit: completedItem.securityDeposit,
      totalEstimatedAmount: 4 * completedItem.pricePerDay + completedItem.securityDeposit,
      message: 'Need this for my university finals week. Will return right after Friday exam.',
      status: 'Completed',
    },
    {
      item: pendingItem._id,
      owner: aarav._id,
      renter: priya._id,
      startDate: addDays(today, 5),
      endDate: addDays(today, 8),
      totalDays: 3,
      pricePerDay: pendingItem.pricePerDay,
      rentalAmount: 3 * pendingItem.pricePerDay,
      securityDeposit: pendingItem.securityDeposit,
      totalEstimatedAmount: 3 * pendingItem.pricePerDay + pendingItem.securityDeposit,
      message: 'Shooting a weekend cultural event in Indiranagar. Can pick up Friday morning.',
      status: 'Pending',
    },
  ]);

  return {
    skipped: false,
    usersCreated: sampleUsers.length + 1,
    adminEmail: adminUser.email,
    itemsCreated: createdItems.length,
    rentalsCreated: 2,
  };
};

const seedIfEmpty = async () => seedDatabase({ force: false });

module.exports = {
  seedDatabase,
  seedIfEmpty,
};
