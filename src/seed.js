// Demo data so the app is never empty on first launch.
const day = 24 * 60 * 60 * 1000;
const now = Date.now();

// Demo password for every seeded account: "hero123"
// (SHA-256 hash below, computed at first launch in store.js)
export const DEMO_PASSWORD = 'hero123';

export const SEED_USERS = [
  {
    id: 'u_demo', name: 'Demo Hero', email: 'demo@bookcycle.app', alias: 'The Page Turner',
    tagline: 'Every book I pass on is a power-up for someone else.',
    institution: 'Kalasalingam Academy of Research and Education', institutionType: 'college',
    city: 'Srivilliputhur', bio: 'ECE student. Clearing my shelf one semester at a time.', avatar: null, joined: now - 40 * day,
  },
  {
    id: 'u_priya', name: 'Priya R', email: 'priya@bookcycle.app', alias: 'Captain Calculus',
    tagline: 'Maths is my superpower — now it can be yours.',
    institution: 'Anna University, Chennai', institutionType: 'college',
    city: 'Chennai', bio: 'Third-year CSE. Donating everything I no longer need.', avatar: null, joined: now - 90 * day,
  },
  {
    id: 'u_arjun', name: 'Arjun K', email: 'arjun@bookcycle.app', alias: 'Doctor Chem',
    tagline: 'Reactions, solutions, and second-hand bargains.',
    institution: 'Kendriya Vidyalaya, Madurai', institutionType: 'school',
    city: 'Madurai', bio: 'Passed Class 12. Passing my NCERTs on.', avatar: null, joined: now - 60 * day,
  },
  {
    id: 'u_meena', name: 'Meena S', email: 'meena@bookcycle.app', alias: 'The Circuit Sorceress',
    tagline: 'Ohm my god, these books are cheap.',
    institution: 'Kalasalingam Academy of Research and Education', institutionType: 'college',
    city: 'Srivilliputhur', bio: 'EEE final year. Happy to swap.', avatar: null, joined: now - 20 * day,
  },
];

const b = (o) => ({ photos: [], status: 'available', delivery: ['parcel'], price: 0, exchangeFor: '', ...o });

export const SEED_BOOKS = [
  b({ id: 'b1', ownerId: 'u_priya', title: 'Higher Engineering Mathematics', author: 'B.S. Grewal', subject: 'Mathematics', level: 'Semester 1–4', institution: 'Anna University, Chennai', institutionType: 'college', condition: 'good', conditionNotes: 'Cover slightly bent at one corner. Pencil marks in chapters 2–3 (erasable). All pages intact, binding strong.', flags: { highlighting: false, writing: true, missingPages: false, coverDamage: true }, mode: 'sell', price: 250, city: 'Chennai', delivery: ['parcel', 'pickup'], createdAt: now - 2 * day }),
  b({ id: 'b2', ownerId: 'u_arjun', title: 'NCERT Physics Part 1 & 2 (Class 12)', author: 'NCERT', subject: 'Physics', level: 'Class 12', institution: 'Kendriya Vidyalaya, Madurai', institutionType: 'school', condition: 'like-new', conditionNotes: 'Used for one year with a plastic cover. No writing, no highlighting. Looks almost new.', flags: { highlighting: false, writing: false, missingPages: false, coverDamage: false }, mode: 'donate', city: 'Madurai', createdAt: now - 1 * day }),
  b({ id: 'b3', ownerId: 'u_meena', title: 'Electronic Devices and Circuit Theory', author: 'Boylestad & Nashelsky', subject: 'Electronics', level: 'Semester 3', institution: 'Kalasalingam Academy of Research and Education', institutionType: 'college', condition: 'fair', conditionNotes: 'Yellow highlighting in roughly 40 pages. Spine creased but no loose pages. Small coffee stain on back cover.', flags: { highlighting: true, writing: false, missingPages: false, coverDamage: true }, mode: 'exchange', exchangeFor: 'Digital Design by Morris Mano (any edition)', city: 'Srivilliputhur', delivery: ['pickup', 'parcel'], createdAt: now - 3 * day }),
  b({ id: 'b4', ownerId: 'u_priya', title: 'Let Us C', author: 'Yashavant Kanetkar', subject: 'Programming', level: 'Semester 1', institution: 'Anna University, Chennai', institutionType: 'college', condition: 'good', conditionNotes: 'Name written on the first page. A few dog-eared pages. Otherwise clean.', flags: { highlighting: false, writing: true, missingPages: false, coverDamage: false }, mode: 'sell', price: 120, city: 'Chennai', createdAt: now - 5 * day }),
  b({ id: 'b5', ownerId: 'u_arjun', title: 'NCERT Chemistry Part 1 (Class 11)', author: 'NCERT', subject: 'Chemistry', level: 'Class 11', institution: 'Kendriya Vidyalaya, Madurai', institutionType: 'school', condition: 'worn', conditionNotes: 'Heavily used: notes in margins on most pages, cover taped. Every page is present and readable.', flags: { highlighting: true, writing: true, missingPages: false, coverDamage: true }, mode: 'donate', city: 'Madurai', createdAt: now - 6 * day }),
  b({ id: 'b6', ownerId: 'u_meena', title: 'Signals and Systems', author: 'Alan V. Oppenheim', subject: 'Electronics', level: 'Semester 4', institution: 'Kalasalingam Academy of Research and Education', institutionType: 'college', condition: 'like-new', conditionNotes: 'Bought last semester, read twice. No marks at all. Comes with the original solutions booklet.', flags: { highlighting: false, writing: false, missingPages: false, coverDamage: false }, mode: 'sell', price: 400, city: 'Srivilliputhur', delivery: ['parcel', 'pickup'], createdAt: now - 4 * day }),
  b({ id: 'b7', ownerId: 'u_demo', title: 'Digital Design', author: 'M. Morris Mano', subject: 'Electronics', level: 'Semester 2', institution: 'Kalasalingam Academy of Research and Education', institutionType: 'college', condition: 'good', conditionNotes: 'Light pencil underlining in the first three chapters. Binding solid, cover clean.', flags: { highlighting: false, writing: true, missingPages: false, coverDamage: false }, mode: 'sell', price: 180, city: 'Srivilliputhur', delivery: ['parcel', 'pickup'], createdAt: now - 8 * day }),
  b({ id: 'b8', ownerId: 'u_arjun', title: 'R.D. Sharma Mathematics (Class 10)', author: 'R.D. Sharma', subject: 'Mathematics', level: 'Class 10', institution: 'Kendriya Vidyalaya, Madurai', institutionType: 'school', condition: 'good', conditionNotes: 'Solved exercises marked with ticks in pen. No torn pages.', flags: { highlighting: false, writing: true, missingPages: false, coverDamage: false }, mode: 'sell', price: 150, city: 'Madurai', createdAt: now - 9 * day }),
];

export const SEED_REQUESTS = [
  {
    id: 'r1', bookId: 'b7', buyerId: 'u_meena', sellerId: 'u_demo', message: 'Hi! I need this for my Digital Electronics course. Can you parcel it to Madurai?',
    delivery: 'parcel', address: '12, North Street, Madurai 625001', phone: '9876543210', offer: '', status: 'pending',
    courier: '', trackingId: '', note: '', history: [{ status: 'pending', at: now - 1 * day }], createdAt: now - 1 * day,
  },
];
