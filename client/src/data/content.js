/**
 * Fixed page copy (headings and short texts from the approved layouts).
 * Business data (listings, projects, contacts, team...) comes from the API, edited in admin.
 */
export const brand = { name: 'Shakrial Estate & Builders', shortName: 'Shakrial', descriptor: 'Estate & Builders' };

export const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'Properties', to: '/properties' },
  { label: 'Projects', to: '/projects' },
  { label: 'Societies', to: '/societies', needs: 'societies' },
  { label: 'Services', to: '/services' },
  { label: 'About', to: '/about' },
  { label: 'Team', to: '/team', needs: 'team' },
];

export const footerColumns = [
  {
    title: 'Explore',
    links: [
      { label: 'Properties', to: '/properties' },
      { label: 'Projects', to: '/projects' },
      { label: 'Payment Plans', to: '/payment-plans', needs: 'projects' },
      { label: 'Societies & Sectors', to: '/societies', needs: 'societies' },
      { label: 'Services', to: '/services' },
      { label: 'About', to: '/about' },
      { label: 'Team', to: '/team', needs: 'team' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'Buy / Sell / Build', to: '/apply' },
      { label: 'Sell or Rent Out Your Property', to: '/apply?need=sell' },
      { label: 'Contact', to: '/contact' },
      { label: 'FAQs', to: '/faqs', needs: 'faqs' },
      { label: 'Privacy Policy', to: '/privacy' },
    ],
  },
];

export const hero = {
  title: 'Turning Your Property Dreams into Reality.',
  text: 'Buy, sell, rent and build with confidence in Islamabad and Rawalpindi.',
};

/* Placeholder photos supplied by SeniByte. Replace with the client's own photos before launch. */
export const heroPhotos = {
  main: { url: '/images/villa-pool.webp', blurhash: 'LfK2FvxaRjog%%NdxZt8.TWCM{WC', alt: 'Modern white villa with a pool' },
  second: { url: '/images/villa-terrace.webp', blurhash: 'LTH.mQt8RjkDTOX9ogt7S8t7WBof', alt: 'Modern house with large glass doors' },
};

export const homePhotos = {
  curved: { url: '/images/home-curved-terrace.webp', alt: 'Modern home with a curved glass terrace' },
  carport: { url: '/images/home-modern-carport.webp', alt: 'Modern two-storey home with a carport at dusk' },
  wavy: { url: '/images/wavy-building.webp', alt: 'Curved white apartment building' },
  stages: { url: '/images/build-stages.webp', alt: 'One building shown from foundation to grey structure to finished home' },
  evening: { url: '/images/house-evening.webp', alt: 'Modern stone and wood house at sunset' },
};

export const buildSteps = [
  { id: 'foundation', title: 'Foundation', text: 'Groundwork and footings that carry the whole building.' },
  { id: 'structure', title: 'Grey structure', text: 'Columns and floor slabs rise, one level at a time.' },
  { id: 'finishing', title: 'Finishing', text: 'Walls, windows and final details complete the tower.' },
];

export const servicesIntro = {
  title: 'Our Services',
  text: 'We help with buy, rent and sale properties & plots, paperwork, arrange legal help when required, and book site visits at your time.',
};

export const whyChooseUs = {
  trust: {
    title: 'Trust & Transparency',
    text: 'Clear information before you commit. We tell you what we would tell family, so every decision is an informed one.',
  },
  quality: {
    title: 'Quality & Excellence',
    text: 'Care in every project we build and every deal we handle, from the first site visit to the final handover.',
  },
  satisfaction: { title: 'Customer Satisfaction', text: 'Guidance that continues until your work is done.' },
  local: {
    title: 'Local Market Expertise',
    text: 'Working in Islamabad and Rawalpindi since 2002, we help you compare societies, prices and plots with confidence.',
  },
};

export const contact = {
  text: 'Our team is here to help you find the right property in Islamabad and Rawalpindi.',
};

export const propertiesPage = {
  title: 'Find Your Property',
  text: 'Houses, apartments, plots and commercial spaces for sale and rent.',
  listTitle: 'All Listed Properties',
  pageSize: 9,
};

export const projectsPage = {
  title: 'Modern Living and Business Addresses',
  text: 'Residential and commercial high-rise projects by Shakrial Estate & Builders.',
  howItWorks: ['Tell us your need', 'Shortlist', 'Site visit', 'Documentation', 'Handover'],
  completed: {
    title: 'Completed Projects',
    text: 'Projects we have built and handed over to their owners.',
  },
};

export const societiesPage = {
  title: 'Societies & Sectors We Deal In',
  homeTitle: 'Societies & Sectors We Deal In',
  text: 'Each area has its own consultant who knows it well. Contact them directly for plots, houses and prices there.',
  empty: 'The list of societies and sectors is being added. Contact us and we will connect you with the right consultant.',
  homeLimit: 6,
};

export const aboutPage = {
  title: 'About Shakrial Estate & Builders',
  introTitle: 'Working in Real Estate Since 2002',
  whyTitle: 'Why Clients Choose Shakrial',
  teamTitle: 'The People Behind Your Property Decisions',
  teamPreview: 4,
  officesTitle: 'Visit Our Offices',
};

export const teamPage = {
  title: 'Our Team',
  text: 'The people behind your property decisions in Islamabad and Rawalpindi.',
};

export const applyPage = {
  title: 'Tell Us What You Need',
  text: 'Answer a few quick questions. It takes under a minute, and our team will get back to you with options that match.',
  nav: 'Buy / Sell / Build',
  privacy: 'This opens WhatsApp with your answers ready to send. Nothing is saved on this website.',
  sentTitle: 'Your request is ready to send',
  sentText: 'WhatsApp has opened with your answers. Press send there and our team will get back to you shortly.',
  callTitle: 'Thank you, we have your details',
  callText: 'Please call us and share these details, and our team will help you from there.',
};
