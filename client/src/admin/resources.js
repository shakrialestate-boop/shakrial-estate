/** What each admin section edits. Field types are rendered by fields/FormField.jsx. */
import { BadgeCheck, Briefcase, Building2, Handshake, HelpCircle, Landmark, MapPinned, Megaphone, Users } from 'lucide-react';
import { MAX_PHOTOS } from '../components/ui/Gallery.jsx';
import { formatPkrShort, typeLabels } from '../lib/listings.js';
import { socialPlatforms } from '../lib/social.js';

const order = { name: 'order', label: 'Order', type: 'number', help: 'Lower numbers show first.', default: 0 };
const published = (label = 'Show on website', def = true) => ({ name: 'published', label, type: 'checkbox', default: def });

export const resources = {
  properties: {
    icon: Building2,
    tone: 'blue',
    status: (p) => (p.isSample ? { label: 'Sample', tone: 'red' } : p.featured ? { label: 'Featured', tone: 'yellow' } : null),
    title: 'Properties',
    singular: 'property',
    endpoint: '/admin/properties',
    publicPath: (item) => `/properties/${item.ref}`,
    columns: [
      { label: 'ID', value: (p) => p.ref, numeric: true },
      { label: 'Title', value: (p) => p.title, main: true },
      { label: 'For', value: (p) => (p.purpose === 'rent' ? 'Rent' : 'Sale') },
      { label: 'City', value: (p) => p.city },
      { label: 'Price', value: (p) => (typeof p.price === 'number' ? formatPkrShort(p.price) : 'On call'), numeric: true },
    ],
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'purpose', label: 'For', type: 'select', options: [['sale', 'Sale'], ['rent', 'Rent']], default: 'sale' },
      { name: 'type', label: 'Type', type: 'select', options: Object.entries(typeLabels), default: 'house' },
      { name: 'city', label: 'City', type: 'text', required: true, suggestions: ['Islamabad', 'Rawalpindi'] },
      { name: 'society', label: 'Society or area', type: 'text' },
      { name: 'size', label: 'Size', type: 'text', help: 'For example: 10 Marla, 1 Kanal, 1,200 sq ft.' },
      { name: 'beds', label: 'Bedrooms', type: 'number', help: 'Leave empty for plots and commercial.' },
      { name: 'baths', label: 'Bathrooms', type: 'number' },
      { name: 'price', label: 'Price (PKR)', type: 'number', help: 'Digits only, e.g. 45000000. For rent, the monthly rent. Leave empty to show "Price on Call".' },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'features', label: 'Features', type: 'list', help: 'One per line.' },
      { name: 'mapUrl', label: 'Google Maps link', type: 'text', help: 'Open the place in Google Maps, tap Share, copy the link.' },
      { name: 'photos', label: 'Photos', type: 'images', max: MAX_PHOTOS, help: `Up to ${MAX_PHOTOS}. The first photo is the cover.` },
      { name: 'featured', label: 'Feature on the home page', type: 'checkbox', default: false },
      published(),
    ],
  },
  projects: {
    icon: Landmark,
    tone: 'yellow',
    status: (p) => (!p.price && !p.paymentPlan?.length ? { label: 'Needs price', tone: 'red' } : null),
    title: 'Projects',
    singular: 'project',
    endpoint: '/admin/projects',
    publicPath: (item) => `/projects/${item.slug}`,
    columns: [
      { label: 'Name', value: (p) => p.name, main: true },
      { label: 'Status', value: (p) => p.status },
      { label: 'Price or plan', value: (p) => p.price || p.paymentPlan?.[0] || 'Missing' },
    ],
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'slug', label: 'Web address', type: 'text', help: 'Part of the page link, e.g. time-square-residence. Leave empty to create it from the name.' },
      { name: 'status', label: 'Status', type: 'text', help: 'For example: Booking open, Under construction.' },
      { name: 'location', label: 'Location', type: 'text' },
      { name: 'price', label: 'Price', type: 'text', help: 'A price or a payment plan is required before publishing.' },
      { name: 'paymentPlan', label: 'Payment plan', type: 'list', help: 'One line per step, e.g. "25% down payment".' },
      { name: 'unitTypes', label: 'Unit types', type: 'list', help: 'Optional. One per line.' },
      { name: 'sizes', label: 'Sizes', type: 'list', help: 'Optional. One per line.' },
      { name: 'amenities', label: 'Amenities', type: 'list', help: 'Optional. One per line.' },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'brochure', label: 'Brochure (PDF)', type: 'file' },
      {
        name: 'links', label: 'Page links', type: 'objectList', max: 10, itemLabel: 'Link',
        help: 'Optional. Buttons shown on the project, e.g. "Location map" or "Floor plans".',
        fields: [
          { name: 'title', label: 'Link title', type: 'text', help: 'Button text, e.g. Location map' },
          { name: 'url', label: 'Link', type: 'text', help: 'A full https:// link, or a page on this site such as /contact' },
        ],
      },
      { name: 'photos', label: 'Photos', type: 'images', max: MAX_PHOTOS, help: `Up to ${MAX_PHOTOS}. The first photo is the cover.` },
      order,
      published('Show on website', false),
    ],
  },
  completedProjects: {
    icon: BadgeCheck,
    tone: 'green',
    status: (p) => (p.onHome ? { label: 'Home page', tone: 'yellow' } : null),
    title: 'Completed Projects',
    singular: 'completed project',
    endpoint: '/admin/completed-projects',
    publicPath: () => '/projects#completed',
    help: 'Finished projects, shown on the Projects page to build trust. They have no page of their own. Tick "Show on the home page" on up to 3 to feature them there too (lowest order first).',
    columns: [
      { label: '#', value: (p) => p.order },
      { label: 'Name', value: (p) => p.name, main: true },
      { label: 'Completed', value: (p) => p.completedIn },
      { label: 'Location', value: (p) => p.location },
    ],
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'location', label: 'Location', type: 'text' },
      { name: 'completedIn', label: 'Completed in', type: 'text', help: 'Year or date, e.g. 2021.' },
      { name: 'description', label: 'Short description', type: 'textarea', rows: 3, help: 'Optional. A line or two, e.g. "12-storey residential tower, 96 apartments handed over."' },
      { name: 'photos', label: 'Photos', type: 'images', max: MAX_PHOTOS, help: `Up to ${MAX_PHOTOS}. The first photo is the cover; visitors can step through the rest.` },
      {
        name: 'socials', label: 'Social media links', type: 'objectList', max: 10, itemLabel: 'Social link',
        help: 'Optional. Pages or posts about this project, shown as buttons on its card.',
        fields: [
          { name: 'platform', label: 'Platform', type: 'select', options: Object.entries(socialPlatforms), default: 'facebook' },
          { name: 'url', label: 'Link', type: 'text', help: 'Full link, e.g. https://facebook.com/yourpage' },
        ],
      },
      order,
      { name: 'onHome', label: 'Show on the home page', type: 'checkbox', default: false },
      published(),
    ],
  },
  societies: {
    icon: MapPinned,
    tone: 'blue',
    title: 'Societies & Sectors',
    singular: 'society or sector',
    endpoint: '/admin/societies',
    publicPath: () => '/societies',
    help: 'Societies and sectors you deal in, each with its own consultant. "Contact Consultant" on the website opens WhatsApp with that consultant, not the office number. The first 6 (lowest order first) also show on the home page.',
    status: (s) => (s.photo?.url ? null : { label: 'No photo', tone: 'yellow' }),
    columns: [
      { label: '#', value: (s) => s.order },
      { label: 'Name', value: (s) => s.name, main: true },
      { label: 'Type', value: (s) => (s.kind === 'sector' ? 'Sector' : 'Society') },
      { label: 'Consultant', value: (s) => s.consultantName },
      { label: 'Number', value: (s) => s.consultantPhone },
    ],
    fields: [
      { name: 'name', label: 'Society or sector name', type: 'text', required: true, help: 'e.g. DHA Phase 2, Bahria Town Phase 8, G-13.' },
      { name: 'kind', label: 'Type', type: 'select', options: [['society', 'Society'], ['sector', 'Sector']], default: 'society' },
      { name: 'location', label: 'City or area', type: 'text', help: 'Optional, e.g. Islamabad.', suggestions: ['Islamabad', 'Rawalpindi'] },
      { name: 'photo', label: 'Photo', type: 'image', help: 'Landscape photo of the society or its gate. Best size 1200 × 800 pixels (3:2), at least 900 × 600. JPG, PNG or WebP, up to 10 MB. It is cropped to fill the card, so keep the main subject in the centre.' },
      { name: 'consultantName', label: "Consultant's name", type: 'text', required: true },
      { name: 'consultantPhone', label: "Consultant's mobile number", type: 'text', required: true, help: 'Must be on WhatsApp. e.g. 0300 1234567 or +92 300 1234567. Visitors message and call this number.' },
      order,
      published(),
    ],
  },
  team: {
    icon: Users,
    tone: 'green',
    title: 'Team',
    singular: 'team member',
    endpoint: '/admin/team',
    columns: [
      { label: '#', value: (m) => m.order },
      { label: 'Name', value: (m) => m.name, main: true },
      { label: 'Designation', value: (m) => m.designation },
      { label: 'City', value: (m) => m.city },
    ],
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'designation', label: 'Designation', type: 'text' },
      { name: 'city', label: 'City', type: 'text', help: 'Used for the city tabs on the About page (e.g. Islamabad, Rawalpindi, Dubai).', suggestions: ['Islamabad', 'Rawalpindi', 'Dubai'] },
      { name: 'phone', label: 'Phone (not shown on the site)', type: 'text' },
      { name: 'photo', label: 'Photo', type: 'image' },
      order,
      published(),
    ],
  },
  services: {
    icon: Briefcase,
    tone: 'red',
    title: 'Services',
    singular: 'service',
    endpoint: '/admin/services',
    columns: [
      { label: '#', value: (s) => s.order },
      { label: 'Title', value: (s) => s.title, main: true },
    ],
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'description', label: 'Description', type: 'textarea' },
      order,
      published(),
    ],
  },
  faqs: {
    icon: HelpCircle,
    tone: 'blue',
    title: 'FAQs',
    singular: 'FAQ',
    endpoint: '/admin/faqs',
    max: 10,
    columns: [
      { label: '#', value: (f) => f.order },
      { label: 'Question', value: (f) => f.question, main: true },
    ],
    fields: [
      { name: 'question', label: 'Question', type: 'text', required: true },
      { name: 'answer', label: 'Answer', type: 'textarea', required: true },
      order,
      published('Show on website'),
    ],
  },
  partners: {
    icon: Handshake,
    tone: 'green',
    title: 'Partners',
    singular: 'partner',
    endpoint: '/admin/partners',
    columns: [
      { label: 'Name', value: (p) => p.name, main: true },
    ],
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'logo', label: 'Logo', type: 'image' },
      { name: 'url', label: 'Website link', type: 'text' },
      order,
      published(),
    ],
  },
  announcements: {
    icon: Megaphone,
    tone: 'red',
    title: 'Announcements',
    singular: 'announcement',
    endpoint: '/admin/announcements',
    columns: [
      { label: 'Text', value: (a) => a.text, main: true },
    ],
    help: 'The first live announcement shows in a bar at the top of every page.',
    fields: [
      { name: 'text', label: 'Text', type: 'text', required: true },
      { name: 'linkLabel', label: 'Link text', type: 'text', help: 'Optional, e.g. "See projects".' },
      { name: 'linkUrl', label: 'Link', type: 'text', help: 'A page on this site (e.g. /projects) or a full https:// link.' },
      order,
      published(),
    ],
  },
};

export const settingsSections = [
  {
    title: 'Contact',
    fields: [
      { name: 'whatsappNumber', label: 'WhatsApp number for enquiries', type: 'text', help: 'Full number with country code, e.g. 923001234567. Every form and WhatsApp button uses it. Without it they are hidden.' },
      { name: 'phones', label: 'Phone numbers', type: 'list', max: 2, help: 'Up to 2, one per line. The first one is used for Call buttons.' },
      { name: 'emails', label: 'Emails', type: 'list', max: 2, help: 'Up to 2, one per line.' },
      {
        name: 'offices', label: 'Offices', type: 'objectList', max: 5, itemLabel: 'Office',
        fields: [
          { name: 'name', label: 'Name', type: 'text', help: 'e.g. Head Office, Islamabad' },
          { name: 'address', label: 'Address', type: 'text' },
          { name: 'timings', label: 'Working days and hours', type: 'text' },
          { name: 'phone', label: 'Phone', type: 'text' },
          { name: 'mapUrl', label: 'Google Maps link', type: 'text' },
          {
            name: 'socials', label: 'Social media links', type: 'objectList', max: 10, itemLabel: 'Social link',
            help: 'Optional. Shown as buttons on this office card.',
            fields: [
              { name: 'platform', label: 'Platform', type: 'select', options: Object.entries(socialPlatforms), default: 'facebook' },
              { name: 'url', label: 'Link', type: 'text', help: 'Full link, e.g. https://facebook.com/yourpage' },
            ],
          },
        ],
      },
    ],
  },
  {
    title: 'Company',
    fields: [
      { name: 'companyName', label: 'Company name', type: 'text' },
      { name: 'legalName', label: 'Legal name (footer)', type: 'text' },
      { name: 'tagline', label: 'Tagline', type: 'text' },
      { name: 'aboutText', label: 'About us text', type: 'textarea' },
      {
        name: 'stats', label: 'Numbers on the About page', type: 'objectList', max: 6, itemLabel: 'Number',
        fields: [
          { name: 'value', label: 'Value', type: 'text', help: 'e.g. 2002' },
          { name: 'label', label: 'Label', type: 'text', help: 'e.g. Working since' },
        ],
      },
    ],
  },
  {
    title: 'Message from the owner',
    fields: [
      { name: 'owner.name', label: 'Name', type: 'text' },
      { name: 'owner.title', label: 'Title', type: 'text' },
      { name: 'owner.message', label: 'Message', type: 'textarea', help: 'The section is hidden until a message is added.' },
      { name: 'owner.photo', label: 'Photo', type: 'image' },
    ],
  },
  {
    title: 'Social links',
    fields: ['facebook', 'instagram', 'youtube', 'tiktok', 'linkedin', 'x'].map((key) => ({
      name: `social.${key}`, label: key === 'x' ? 'X (Twitter)' : key[0].toUpperCase() + key.slice(1), type: 'text',
    })),
  },
  {
    title: 'Privacy policy',
    fields: [{ name: 'privacyText', label: 'Privacy policy text', type: 'textarea', rows: 12 }],
  },
];
