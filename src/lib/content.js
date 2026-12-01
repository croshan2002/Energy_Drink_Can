// Every fact on the page, in the JSON-LD and in llms.txt comes from this file.
export const SITE_URL = (
  (typeof process !== 'undefined' && process.env && process.env.VITE_SITE_URL) ||
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_SITE_URL) ||
  'https://www.example.com'
).replace(/\/$/, '')

export const LAST_UPDATED = '2026-12-02'

export const BRAND = {
  name: 'PATAKA',
  legalName: 'Pataka Beverages Pvt. Ltd.',
  city: 'Coimbatore',
  country: 'IN',
  email: 'hello@pataka.example',
}

export const PRODUCT = {
  name: 'PATAKA Energy',
  tagline: 'Indian-flavoured energy drink',
  summary:
    'PATAKA Energy is a 250 ml carbonated energy drink made in India, with 72 mg of caffeine per can and four flavours: Alphonso Mango, Guava Chilli, Kala Khatta and a zero-sugar Nimbu. One can costs ₹50; a mixed crate of 12 costs ₹540.',
  volumeMl: 250,
  caffeineMg: 72,
  canPrice: 50,
  cratePrice: 540,
  crateSize: 12,
  currency: 'INR',
  shelfLifeMonths: 9,
}

// bg/ink: light theme (vivid). deep/glow: dark theme. can: label colour on the 3D can.
export const FLAVOURS = [
  {
    id: 'mango',
    name: 'Alphonso Mango',
    short: 'Mango',
    notes: 'Ripe Ratnagiri mango, a little tart at the end.',
    sugarG: 13,
    kcal: 55,
    sweetener: null,
    bg: '#ffb22e',
    ink: '#2a1500',
    deep: '#2a1a06',
    glow: '#ffb22e',
    can: '#ff9f1c',
    band: '#2a1500',
  },
  {
    id: 'guava',
    name: 'Guava Chilli',
    short: 'Guava',
    notes: 'Pink guava with a pinch of chilli and rock salt, like the cart outside school.',
    sugarG: 12,
    kcal: 51,
    sweetener: null,
    bg: '#ff7a93',
    ink: '#2d0710',
    deep: '#2c0c16',
    glow: '#ff7a93',
    can: '#ff4f73',
    band: '#2d0710',
  },
  {
    id: 'khatta',
    name: 'Kala Khatta',
    short: 'Khatta',
    notes: 'Jamun and black salt. Sweet, sour and a bit salty, all at once.',
    sugarG: 12,
    kcal: 50,
    sweetener: null,
    bg: '#b693e6',
    ink: '#1d0a33',
    deep: '#1f1031',
    glow: '#c3a2f2',
    can: '#5a2a8c',
    band: '#f2e8ff',
  },
  {
    id: 'nimbu',
    name: 'Nimbu Zero',
    short: 'Nimbu',
    notes: 'Lemon, lime and a whisper of mint. No sugar.',
    sugarG: 0,
    kcal: 3,
    sweetener: 'Sucralose',
    bg: '#dcec72',
    ink: '#1b2203',
    deep: '#18200a',
    glow: '#dcec72',
    can: '#c8e04a',
    band: '#1b2203',
  },
]

export const FLAVOUR_BY_ID = Object.fromEntries(FLAVOURS.map((f) => [f.id, f]))

// Per-can nutrition (250 ml). Shown per 100 ml too, computed.
export const NUTRITION_BASE = [
  { name: 'Caffeine', perCan: 72, unit: 'mg' },
  { name: 'Taurine', perCan: 1000, unit: 'mg' },
  { name: 'Vitamin B3 (niacin)', perCan: 8, unit: 'mg' },
  { name: 'Vitamin B6', perCan: 1, unit: 'mg' },
  { name: 'Vitamin B12', perCan: 1.2, unit: 'µg' },
  { name: 'Sodium', perCan: 95, unit: 'mg' },
]

export const INGREDIENTS =
  'Carbonated water, sugar (none in Nimbu Zero), fruit juice concentrate (mango, guava, jamun or lemon, 5%), acidity regulators (330, 331), taurine, caffeine, black salt (Kala Khatta, Guava Chilli), vitamins (B3, B6, B12), natural flavours. Nimbu Zero: sweetener (955).'

export const LABEL_ADVICE =
  'Contains caffeine. Not recommended for children, pregnant or lactating women, or people sensitive to caffeine. Do not take more than two cans a day. Do not mix with alcohol.'

export const ORDER_STEPS = [
  { title: 'Fill the crate', text: 'Tap a flavour to drop a can into the next empty slot. Mix any way you like, 12 cans to a crate.' },
  { title: 'Check the crate', text: 'Tap a can in the crate to take it out. The price stays ₹540 for any mix of 12.' },
  { title: 'Add it to the cart', text: 'Delivery is free in India and takes 2 to 4 days. Cans ship chilled-safe in a recyclable carton.' },
]

export const FAQ = [
  {
    q: 'How much caffeine is in a can of PATAKA Energy?',
    a: '72 mg in every 250 ml can, in all four flavours, including Nimbu Zero. That is about the same as a small cup of filter coffee.',
  },
  {
    q: 'Which PATAKA flavour has no sugar?',
    a: 'Nimbu Zero. It is sweetened with sucralose and has 3 kcal a can. Alphonso Mango has 13 g of sugar a can; Guava Chilli and Kala Khatta have 12 g.',
  },
  {
    q: 'Can children drink PATAKA?',
    a: 'No. Like every caffeinated energy drink, the label says it is not recommended for children, pregnant or lactating women, or people sensitive to caffeine.',
  },
  {
    q: 'How many cans can I drink in a day?',
    a: 'The label advises no more than two cans a day, and not mixed with alcohol. If you have a health condition, ask your doctor first.',
  },
  {
    q: 'Is PATAKA vegetarian?',
    a: 'Yes. All four flavours carry the green vegetarian mark. The taurine is made synthetically, not from animals.',
  },
  {
    q: 'How much does PATAKA cost?',
    a: '₹50 for one 250 ml can. A crate of 12 in any mix of flavours costs ₹540, which works out to ₹45 a can, with free delivery in India.',
  },
  {
    q: 'How long does an unopened can last?',
    a: '9 months from the packing date printed on the bottom of the can. Store it somewhere cool and out of direct sun, and drink it chilled.',
  },
]
