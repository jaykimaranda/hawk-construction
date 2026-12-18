/** Company details used across the site. Move to the CMS in the Sanity phase. */
export const site = {
  name: 'HAWK',
  legalName: 'Hawk Construction Ltd.',
  tagline: 'Built to outlast us.',
  description:
    'General contractor building civic, commercial and residential projects across British Columbia since 1987.',
  phone: '(604) 555 0187',
  phoneHref: 'tel:+16045550187',
  email: 'build@hawk.build',
  address: ['1180 Industrial Way', 'Vancouver, BC V6A 2K4'],
  social: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/' },
    { label: 'Instagram', href: 'https://www.instagram.com/' },
  ],
  maintainedBy: { label: 'Arcadium Agency', href: 'https://arcadium.agency' },
} as const;

export const nav = [
  { label: 'Projects', href: '/projects/' },
  { label: 'Services', href: '/services/' },
  { label: 'About', href: '/about/' },
  { label: 'Contact', href: '/contact/' },
] as const;

export const stats = [
  { label: 'YEARS ON SITE', value: '38' },
  { label: 'BUILDINGS DELIVERED', value: '412' },
  { label: 'SQUARE FEET BUILT', value: '9.6M' },
  { label: 'LOST-TIME INCIDENTS, 2025', value: '0' },
];

export const steps = [
  { title: 'Listen', text: 'A site walk and a frank talk about budget, timing and risk.' },
  { title: 'Price', text: 'An open-book estimate, line by line, with no hidden allowances.' },
  { title: 'Plan', text: 'Permits, trades and a schedule you can hold us to, week by week.' },
  { title: 'Build', text: 'Our own crews on site, with a weekly report and photos every Friday.' },
  { title: 'Stand behind it', text: 'A ten-year workmanship warranty and a phone number that answers.' },
];

export const clients = [
  { name: 'PORT MERIDIAN', style: 'caps' },
  { name: 'Moss & Lund', style: 'italic' },
  { name: 'KESTREL/RAIL', style: 'mono' },
  { name: 'northvale', style: 'heavy' },
  { name: 'ARBOR', style: 'wide' },
] as const;

/** Delivery-model comparison table, shared by every service page. */
export const compare = {
  columns: [
    { key: 'gc', label: 'GENERAL CONTRACTING' },
    { key: 'db', label: 'DESIGN-BUILD' },
    { key: 'cm', label: 'CONSTRUCTION MGMT' },
  ],
  rows: [
    { label: 'Fixed price before work starts', gc: '●●● Strongest', db: '●●○ Early estimate', cm: '●○○ Cost-plus' },
    { label: 'Speed from idea to site', gc: '●○○ Design first', db: '●●● Fastest', cm: '●●○ Fast-track' },
    { label: 'Your control over design', gc: '●●● Your architect', db: '●●○ Shared', cm: '●●● Your architect' },
    { label: 'One contract, one point of contact', gc: '●●● Yes', db: '●●● Yes', cm: '●○○ Many trade contracts' },
  ],
} as const;

export const offices = [
  {
    kind: 'HEAD OFFICE',
    city: 'Vancouver',
    lines: ['1180 Industrial Way', 'Vancouver, BC V6A 2K4', '(604) 555 0187'],
    image: 'office-vancouver',
    primary: true,
  },
  {
    kind: 'INTERIOR OFFICE',
    city: 'Kelowna',
    lines: ['420 Cawston Avenue, Unit 3', 'Kelowna, BC V1Y 6Z2', '(250) 555 0142'],
    image: 'office-kelowna',
    primary: false,
  },
] as const;
