/**
 * Seed data generator for Bablu Shop.
 * Run once with: node generate-seed.cjs
 * Outputs to public/data/products.json
 */

const fs = require('fs');
const path = require('path');

/** Helper: discountPercent from prices */
function dp(original, offer) {
  return Math.round((1 - offer / original) * 100);
}

const placeholder = (label, color = '6366f1') =>
  `https://placehold.co/400x400/${color}/ffffff?text=${encodeURIComponent(label)}`;

const products = [
  // ─── ARTS: Banner Printing - Normal Banner ───────────────────────────────
  {
    id: 'a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d',
    section: 'arts',
    category: 'Banner Printing - Normal Banner',
    name: 'Standard Vinyl Banner 3×6 ft',
    description:
      'Durable 3×6 feet vinyl banner printed in full colour with UV-resistant inks. Ideal for shop fronts, events, and promotions. Comes with hemmed edges and brass grommets.',
    image: placeholder('Normal Banner', '6366f1'),
    originalPrice: 650,
    offerPrice: 499,
    discountPercent: dp(650, 499),
    isAvailable: true,
    createdAt: '2024-01-10T09:00:00.000Z',
    updatedAt: '2024-03-05T11:30:00.000Z',
  },
  {
    id: 'b2c3d4e5-f6a7-4b8c-9d0e-1f2a3b4c5d6e',
    section: 'arts',
    category: 'Banner Printing - Normal Banner',
    name: 'Flex Banner 4×8 ft Single Side',
    description:
      'Single-sided flex banner 4×8 feet, suitable for outdoor advertising. Water-resistant print with vibrant colours that last all season.',
    image: placeholder('Flex Banner', '6366f1'),
    originalPrice: 900,
    offerPrice: 900,
    discountPercent: dp(900, 900),
    isAvailable: true,
    createdAt: '2024-01-12T10:00:00.000Z',
    updatedAt: '2024-01-12T10:00:00.000Z',
  },
  // ─── ARTS: Banner Printing - High-Quality Banner ──────────────────────────
  {
    id: 'c3d4e5f6-a7b8-4c9d-0e1f-2a3b4c5d6e7f',
    section: 'arts',
    category: 'Banner Printing - High-Quality Banner',
    name: 'Premium Star-Flex Banner 4×8 ft',
    description:
      'High-resolution star-flex banner with 720 dpi print quality. Vibrant, sharp output suitable for premium branding and high-traffic display areas.',
    image: placeholder('HQ Banner', '4f46e5'),
    originalPrice: 1400,
    offerPrice: 1199,
    discountPercent: dp(1400, 1199),
    isAvailable: true,
    createdAt: '2024-01-15T10:00:00.000Z',
    updatedAt: '2024-02-20T09:00:00.000Z',
  },
  {
    id: 'd4e5f6a7-b8c9-4d0e-1f2a-3b4c5d6e7f80',
    section: 'arts',
    category: 'Banner Printing - High-Quality Banner',
    name: 'Backlit Star-Flex Banner 3×5 ft',
    description:
      'Backlit-compatible star-flex banner for illuminated display boxes. 3×5 ft size. Excellent colour transmission for nighttime visibility.',
    image: placeholder('Backlit Banner', '4f46e5'),
    originalPrice: 1800,
    offerPrice: 1800,
    discountPercent: 0,
    isAvailable: true,
    createdAt: '2024-02-01T08:00:00.000Z',
    updatedAt: '2024-02-01T08:00:00.000Z',
  },
  // ─── ARTS: Lighting Boards ────────────────────────────────────────────────
  {
    id: 'e5f6a7b8-c9d0-4e1f-2a3b-4c5d6e7f8091',
    section: 'arts',
    category: 'Lighting Boards',
    name: 'LED Acrylic Glow Sign Board 2×3 ft',
    description:
      'Illuminated acrylic sign board with edge-lit LED technology. 2×3 ft, suitable for shops, salons, and offices. Energy-efficient with a soft glow.',
    image: placeholder('Lighting Board', '7c3aed'),
    originalPrice: 2500,
    offerPrice: 1999,
    discountPercent: dp(2500, 1999),
    isAvailable: true,
    createdAt: '2024-01-20T10:00:00.000Z',
    updatedAt: '2024-03-15T12:00:00.000Z',
  },
  {
    id: 'f6a7b8c9-d0e1-4f2a-3b4c-5d6e7f809102',
    section: 'arts',
    category: 'Lighting Boards',
    name: 'Neon Flex LED Sign Custom Text',
    description:
      'Custom neon-flex LED sign with your business name or tagline. Available in multiple colours. Indoor/outdoor use, flexible and lightweight.',
    image: placeholder('Neon Sign', '7c3aed'),
    originalPrice: 3500,
    offerPrice: 2999,
    discountPercent: dp(3500, 2999),
    isAvailable: true,
    createdAt: '2024-02-10T11:00:00.000Z',
    updatedAt: '2024-04-01T10:00:00.000Z',
  },
  // ─── ARTS: Number Plates ──────────────────────────────────────────────────
  {
    id: 'a7b8c9d0-e1f2-4a3b-4c5d-6e7f80910203',
    section: 'arts',
    category: 'Number Plates',
    name: 'IND-Style Embossed Number Plate',
    description:
      'High-quality embossed aluminium number plate in standard IND format with reflective film. Supplied in pairs (front and rear). Durable and road-legal style.',
    image: placeholder('Number Plate', 'dc2626'),
    originalPrice: 350,
    offerPrice: 299,
    discountPercent: dp(350, 299),
    isAvailable: true,
    createdAt: '2024-01-18T09:30:00.000Z',
    updatedAt: '2024-02-28T10:00:00.000Z',
  },
  {
    id: 'b8c9d0e1-f2a3-4b4c-5d6e-7f8091020304',
    section: 'arts',
    category: 'Number Plates',
    name: 'Custom Decorative Bike Number Plate',
    description:
      'Stylish decorative number plate for two-wheelers with custom text and graphic design. Available in various colour combinations. For display purposes.',
    image: placeholder('Bike Plate', 'dc2626'),
    originalPrice: 199,
    offerPrice: 199,
    discountPercent: 0,
    isAvailable: true,
    createdAt: '2024-03-01T10:00:00.000Z',
    updatedAt: '2024-03-01T10:00:00.000Z',
  },
  // ─── ARTS: Stickering ─────────────────────────────────────────────────────
  {
    id: 'c9d0e1f2-a3b4-4c5d-6e7f-8091020304a5',
    section: 'arts',
    category: 'Stickering',
    name: 'Vinyl Car Body Sticker (Custom)',
    description:
      'Custom-cut vinyl sticker for car doors, bonnets, or boot. Weather-resistant, UV-fade-proof material. Available in any size up to 2×4 ft.',
    image: placeholder('Car Sticker', '059669'),
    originalPrice: 499,
    offerPrice: 399,
    discountPercent: dp(499, 399),
    isAvailable: true,
    createdAt: '2024-01-25T10:00:00.000Z',
    updatedAt: '2024-03-10T11:00:00.000Z',
  },
  {
    id: 'd0e1f2a3-b4c5-4d6e-7f80-91020304a5b6',
    section: 'arts',
    category: 'Stickering',
    name: 'Glass Window Frosted Sticker Sheet',
    description:
      'Frosted vinyl sticker for glass partitions and shop windows. Provides privacy while allowing light. Easy to apply and remove. Per square foot pricing.',
    image: placeholder('Window Sticker', '059669'),
    originalPrice: 150,
    offerPrice: 150,
    discountPercent: 0,
    isAvailable: false,
    createdAt: '2024-02-14T09:00:00.000Z',
    updatedAt: '2024-04-05T14:00:00.000Z',
  },
  // ─── ARTS: Backlit Boards ─────────────────────────────────────────────────
  {
    id: 'e1f2a3b4-c5d6-4e7f-8091-020304a5b6c7',
    section: 'arts',
    category: 'Backlit Boards',
    name: 'LED Backlit Signage Box 3×2 ft',
    description:
      'Slim aluminium frame backlit sign box with star-flex print panel. Uniform LED back-illumination, single or double sided. Ideal for shop entrances.',
    image: placeholder('Backlit Board', 'b45309'),
    originalPrice: 4500,
    offerPrice: 3799,
    discountPercent: dp(4500, 3799),
    isAvailable: true,
    createdAt: '2024-01-22T10:00:00.000Z',
    updatedAt: '2024-03-20T09:30:00.000Z',
  },
  {
    id: 'f2a3b4c5-d6e7-4f80-9102-0304a5b6c7d8',
    section: 'arts',
    category: 'Backlit Boards',
    name: 'Slim LED Backlit Hoarding 6×3 ft',
    description:
      'Large-format slim LED backlit hoarding for outdoor storefronts. 6×3 ft aluminium snap-frame with UV-stable print. Weather-resistant and durable.',
    image: placeholder('Backlit Hoarding', 'b45309'),
    originalPrice: 5000,
    offerPrice: 4499,
    discountPercent: dp(5000, 4499),
    isAvailable: true,
    createdAt: '2024-02-18T11:00:00.000Z',
    updatedAt: '2024-04-12T10:00:00.000Z',
  },

  // ─── GIFTS: Toys ──────────────────────────────────────────────────────────
  {
    id: 'a3b4c5d6-e7f8-4a90-1020-304a5b6c7d8e',
    section: 'gifts',
    category: 'Toys',
    name: 'Stuffed Teddy Bear 12 inch',
    description:
      'Soft and cuddly 12-inch stuffed teddy bear, made from hypoallergenic plush fabric. Great gift for children and adults alike. Available in brown and white.',
    image: placeholder('Teddy Bear', 'ec4899'),
    originalPrice: 399,
    offerPrice: 299,
    discountPercent: dp(399, 299),
    isAvailable: true,
    createdAt: '2024-01-05T10:00:00.000Z',
    updatedAt: '2024-02-14T08:00:00.000Z',
  },
  {
    id: 'b4c5d6e7-f8a9-4b01-2030-4a5b6c7d8e9f',
    section: 'gifts',
    category: 'Toys',
    name: 'Wooden Building Blocks Set (50 Pieces)',
    description:
      'Educational 50-piece wooden building blocks in bright primary colours. Non-toxic paint, smooth edges. Promotes creativity and fine motor skills in kids aged 3+.',
    image: placeholder('Wooden Blocks', 'ec4899'),
    originalPrice: 599,
    offerPrice: 599,
    discountPercent: 0,
    isAvailable: true,
    createdAt: '2024-01-08T10:00:00.000Z',
    updatedAt: '2024-01-08T10:00:00.000Z',
  },
  // ─── GIFTS: Key Chains ────────────────────────────────────────────────────
  {
    id: 'c5d6e7f8-a9b0-4c12-3040-5a6b7c8d9e0f',
    section: 'gifts',
    category: 'Key Chains',
    name: 'Custom Photo Metal Keychain',
    description:
      'Personalised metal keychain with your photo printed on high-gloss sublimation coating. Durable zinc alloy frame with split ring. Size: 3×4 cm.',
    image: placeholder('Photo Keychain', 'f59e0b'),
    originalPrice: 149,
    offerPrice: 99,
    discountPercent: dp(149, 99),
    isAvailable: true,
    createdAt: '2024-01-11T10:00:00.000Z',
    updatedAt: '2024-03-01T09:00:00.000Z',
  },
  {
    id: 'd6e7f8a9-b0c1-4d23-4050-6a7b8c9d0e1f',
    section: 'gifts',
    category: 'Key Chains',
    name: 'Acrylic Name Keychain (Customised)',
    description:
      'Transparent acrylic keychain laser-engraved with a name or short message. Lightweight and scratch-resistant. Perfect for gifting on birthdays and occasions.',
    image: placeholder('Name Keychain', 'f59e0b'),
    originalPrice: 99,
    offerPrice: 99,
    discountPercent: 0,
    isAvailable: true,
    createdAt: '2024-02-03T10:00:00.000Z',
    updatedAt: '2024-02-03T10:00:00.000Z',
  },
  // ─── GIFTS: Photo Frames ──────────────────────────────────────────────────
  {
    id: 'e7f8a9b0-c1d2-4e34-5060-7a8b9c0d1e2f',
    section: 'gifts',
    category: 'Photo Frames',
    name: 'Personalised Collage Photo Frame 12×10 in',
    description:
      'Wooden collage frame holding up to 6 photos with custom names and date printed below. 12×10 inch size. Wall-mountable with stand option. Great anniversary gift.',
    image: placeholder('Photo Frame', '0ea5e9'),
    originalPrice: 799,
    offerPrice: 649,
    discountPercent: dp(799, 649),
    isAvailable: true,
    createdAt: '2024-01-14T10:00:00.000Z',
    updatedAt: '2024-02-25T11:00:00.000Z',
  },
  {
    id: 'f8a9b0c1-d2e3-4f45-6070-8a9b0c1d2e3f',
    section: 'gifts',
    category: 'Photo Frames',
    name: 'Single Photo Wooden Frame 5×7 in',
    description:
      'Classic single-photo wooden frame, 5×7 inch. Warm natural wood finish. Comes with stand. Perfect for desk or mantelpiece display.',
    image: placeholder('Wooden Frame', '0ea5e9'),
    originalPrice: 299,
    offerPrice: 299,
    discountPercent: 0,
    isAvailable: false,
    createdAt: '2024-02-20T09:00:00.000Z',
    updatedAt: '2024-04-08T14:00:00.000Z',
  },
  // ─── GIFTS: Gifts ─────────────────────────────────────────────────────────
  {
    id: 'a9b0c1d2-e3f4-4a56-7080-9a0b1c2d3e4f',
    section: 'gifts',
    category: 'Gifts',
    name: 'Personalised Gift Hamper — Birthday',
    description:
      'Curated birthday gift hamper with a custom mug, keychain, and mini photo frame. Presented in a decorative box with ribbon. Names and photos customised on request.',
    image: placeholder('Gift Hamper', 'd97706'),
    originalPrice: 999,
    offerPrice: 849,
    discountPercent: dp(999, 849),
    isAvailable: true,
    createdAt: '2024-01-17T10:00:00.000Z',
    updatedAt: '2024-03-08T12:00:00.000Z',
  },
  {
    id: 'b0c1d2e3-f4a5-4b67-8090-0a1b2c3d4e5f',
    section: 'gifts',
    category: 'Gifts',
    name: 'Custom Engraved Pen Set',
    description:
      'Set of two premium metal pens engraved with a personalised name or message. Presented in a velvet gift box. Ideal for corporate gifting, graduations, and farewells.',
    image: placeholder('Pen Set', 'd97706'),
    originalPrice: 499,
    offerPrice: 499,
    discountPercent: 0,
    isAvailable: true,
    createdAt: '2024-02-07T10:00:00.000Z',
    updatedAt: '2024-02-07T10:00:00.000Z',
  },
  // ─── GIFTS: Wall Clocks ───────────────────────────────────────────────────
  {
    id: 'c1d2e3f4-a5b6-4c78-9001-1a2b3c4d5e6f',
    section: 'gifts',
    category: 'Wall Clocks',
    name: 'Personalised Photo Wall Clock 12 in',
    description:
      '12-inch round wall clock with your photo printed on the clock face. Silent quartz movement, AA battery operated. Comes gift-wrapped. A memorable personalised gift.',
    image: placeholder('Wall Clock', '7c3aed'),
    originalPrice: 699,
    offerPrice: 549,
    discountPercent: dp(699, 549),
    isAvailable: true,
    createdAt: '2024-01-19T10:00:00.000Z',
    updatedAt: '2024-03-12T09:30:00.000Z',
  },
  {
    id: 'd2e3f4a5-b6c7-4d89-0112-2a3b4c5d6e7f',
    section: 'gifts',
    category: 'Wall Clocks',
    name: 'Wooden Name Wall Clock 10 in',
    description:
      'Natural wood finish 10-inch wall clock with laser-engraved custom name or quote. Silent sweep second hand. Minimalist design suitable for homes and offices.',
    image: placeholder('Wood Clock', '7c3aed'),
    originalPrice: 849,
    offerPrice: 849,
    discountPercent: 0,
    isAvailable: true,
    createdAt: '2024-02-11T10:00:00.000Z',
    updatedAt: '2024-02-11T10:00:00.000Z',
  },
  // ─── GIFTS: Mug Printing ──────────────────────────────────────────────────
  {
    id: 'e3f4a5b6-c7d8-4e90-1223-3a4b5c6d7e8f',
    section: 'gifts',
    category: 'Mug Printing',
    name: 'Custom Photo Ceramic Mug 11 oz',
    description:
      'Personalised 11 oz white ceramic mug with your photo or design printed via sublimation. Dishwasher-safe glaze. Perfect for birthdays, relationships, and corporate gifting.',
    image: placeholder('Photo Mug', 'ef4444'),
    originalPrice: 299,
    offerPrice: 249,
    discountPercent: dp(299, 249),
    isAvailable: true,
    createdAt: '2024-01-21T10:00:00.000Z',
    updatedAt: '2024-03-18T11:00:00.000Z',
  },
  {
    id: 'f4a5b6c7-d8e9-4f01-2334-4a5b6c7d8e9f',
    section: 'gifts',
    category: 'Mug Printing',
    name: 'Magic Colour-Changing Mug 11 oz',
    description:
      'Heat-sensitive colour-changing mug — black when cold, reveals your photo/message when filled with a hot drink. 11 oz ceramic, hand-wash recommended.',
    image: placeholder('Magic Mug', 'ef4444'),
    originalPrice: 399,
    offerPrice: 349,
    discountPercent: dp(399, 349),
    isAvailable: true,
    createdAt: '2024-02-15T10:00:00.000Z',
    updatedAt: '2024-04-02T09:00:00.000Z',
  },
  // ─── GIFTS: T-Shirt Printing ──────────────────────────────────────────────
  {
    id: 'a5b6c7d8-e9f0-4a12-3445-5a6b7c8d9e0f',
    section: 'gifts',
    category: 'T-Shirt Printing',
    name: 'Custom Printed Cotton T-Shirt',
    description:
      'High-quality 180 GSM 100% cotton round-neck T-shirt with your design, photo, or text printed via DTG (direct-to-garment). Available in all sizes S–XXL. Colour-fast print.',
    image: placeholder('Custom T-Shirt', '10b981'),
    originalPrice: 499,
    offerPrice: 399,
    discountPercent: dp(499, 399),
    isAvailable: true,
    createdAt: '2024-01-23T10:00:00.000Z',
    updatedAt: '2024-03-25T10:00:00.000Z',
  },
  {
    id: 'b6c7d8e9-f0a1-4b23-4556-6a7b8c9d0e1f',
    section: 'gifts',
    category: 'T-Shirt Printing',
    name: 'Couple T-Shirt Set (Printed Pair)',
    description:
      'Matching couple T-shirt set with coordinated personalised prints. 180 GSM cotton, sizes chosen individually. Makes an ideal anniversary or Valentine\'s Day gift.',
    image: placeholder('Couple T-Shirts', '10b981'),
    originalPrice: 999,
    offerPrice: 849,
    discountPercent: dp(999, 849),
    isAvailable: true,
    createdAt: '2024-02-08T10:00:00.000Z',
    updatedAt: '2024-03-30T11:00:00.000Z',
  },
  // ─── GIFTS: Wedding Cards ─────────────────────────────────────────────────
  {
    id: 'c7d8e9f0-a1b2-4c34-5667-7a8b9c0d1e2f',
    section: 'gifts',
    category: 'Wedding Cards',
    name: 'Traditional Wedding Invitation Card (Pack of 50)',
    description:
      'Elegant traditional-style wedding invitation card printed on 300 GSM art paper with gold foiling on the border. Custom names, dates, and venue. Pack of 50.',
    image: placeholder('Wedding Card', 'f43f5e'),
    originalPrice: 1500,
    offerPrice: 1299,
    discountPercent: dp(1500, 1299),
    isAvailable: true,
    createdAt: '2024-01-28T10:00:00.000Z',
    updatedAt: '2024-03-22T10:30:00.000Z',
  },
  {
    id: 'd8e9f0a1-b2c3-4d45-6778-8a9b0c1d2e3f',
    section: 'gifts',
    category: 'Wedding Cards',
    name: 'Modern Minimalist Wedding Card (Pack of 100)',
    description:
      'Clean and contemporary minimalist wedding invitation. Printed on premium matte card stock 350 GSM. Fully customised text and layout. Pack of 100 with matching envelopes.',
    image: placeholder('Modern Card', 'f43f5e'),
    originalPrice: 2500,
    offerPrice: 2500,
    discountPercent: 0,
    isAvailable: false,
    createdAt: '2024-02-22T09:00:00.000Z',
    updatedAt: '2024-04-15T13:00:00.000Z',
  }
];

const outPath = path.join(__dirname, 'public', 'data', 'products.json');
fs.writeFileSync(outPath, JSON.stringify(products, null, 2), 'utf8');
console.log(`Written ${products.length} products to ${outPath}`);

// Validate each product has required fields and correct discountPercent
const requiredFields = ['id','section','category','name','description','image','originalPrice','offerPrice','discountPercent','isAvailable','createdAt','updatedAt'];
let valid = true;
for (const p of products) {
  for (const f of requiredFields) {
    if (p[f] === undefined || p[f] === null || p[f] === '') {
      console.error(`MISSING field "${f}" on product: ${p.name}`);
      valid = false;
    }
  }
  const expected = Math.round((1 - p.offerPrice / p.originalPrice) * 100);
  if (p.discountPercent !== expected) {
    console.error(`discountPercent mismatch on "${p.name}": got ${p.discountPercent}, expected ${expected}`);
    valid = false;
  }
}
if (valid) console.log('All products validated OK.');
