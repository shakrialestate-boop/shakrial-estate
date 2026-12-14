import { z } from 'zod';
import { MAX_FAQS, MAX_OFFICE_SOCIALS, MAX_OFFICES, MAX_PHOTOS, MAX_PROJECT_LINKS, SOCIAL_PLATFORMS } from './models/shared.js';

const text = (max = 200) => z.string().trim().max(max);
const longText = (max = 5000) => z.string().max(max);
const list = (max = 30, itemMax = 200) =>
  z.array(text(itemMax)).max(max).transform((items) => items.filter(Boolean));

// Only web links (https://, http:// or a path on this site). Empty is allowed.
const link = z
  .string()
  .trim()
  .max(1000)
  .refine((v) => v === '' || /^https?:\/\//i.test(v) || /^\/(?!\/)/.test(v), 'Use a full link starting with https://');

const asset = z.object({
  url: link.refine(Boolean, 'Missing file link'),
  publicId: text(300).default(''),
  alt: text(200).default(''),
  blurhash: text(120).default(''),
});
// Social media links (offices, completed projects). Rows without a link are dropped.
const socialLinks = z
  .array(z.object({ platform: z.enum(SOCIAL_PLATFORMS, { errorMap: () => ({ message: 'Choose a platform' }) }), url: link.default('') }))
  .max(MAX_OFFICE_SOCIALS, `At most ${MAX_OFFICE_SOCIALS} social links`)
  .default([])
  .transform((items) => items.filter((s) => s.url));

// Extra pages shown on a project. Empty rows are dropped; a link needs both a title and a URL.
const projectLinks = z
  .array(z.object({ title: text(60).default(''), url: link.default('') }))
  .max(MAX_PROJECT_LINKS, `At most ${MAX_PROJECT_LINKS} links`)
  .default([])
  // Checked before empty rows are dropped, so the error points at the row on screen
  .superRefine((items, ctx) => {
    items.forEach((l, i) => {
      if (!l.title && !l.url) return;
      if (!l.title) ctx.addIssue({ code: 'custom', path: [i, 'title'], message: 'Add a title for this link' });
      if (!l.url) ctx.addIssue({ code: 'custom', path: [i, 'url'], message: 'Add the link' });
    });
  })
  .transform((items) => items.filter((l) => l.title || l.url));

const optionalNumber = z.preprocess(
  (v) => (v === '' || v === undefined ? null : v),
  z.coerce.number().min(0).max(1e13).nullable(),
);
const order = z.coerce.number().int().min(0).max(9999).default(0);

export const schemas = {
  property: z.object({
    title: text(150).min(3, 'Title is required'),
    purpose: z.enum(['sale', 'rent']),
    type: z.enum(['house', 'apartment', 'plot', 'commercial']),
    city: text(80).min(2, 'City is required'),
    society: text(120).default(''),
    size: text(60).default(''),
    beds: optionalNumber.default(null),
    baths: optionalNumber.default(null),
    price: optionalNumber.default(null),
    description: longText().default(''),
    features: list(30, 120).default([]),
    mapUrl: link.default(''),
    photos: z.array(asset).max(MAX_PHOTOS, `At most ${MAX_PHOTOS} photos`).default([]),
    featured: z.boolean().default(false),
    published: z.boolean().default(true),
  }),

  project: z
    .object({
      name: text(120).min(2, 'Name is required'),
      slug: text(80)
        .toLowerCase()
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and dashes')
        .optional(),
      status: text(60).default(''),
      location: text(200).default(''),
      price: text(120).default(''),
      paymentPlan: list(20, 300).default([]),
      unitTypes: list().default([]),
      sizes: list().default([]),
      amenities: list().default([]),
      description: longText().default(''),
      brochure: asset.nullable().default(null),
      links: projectLinks,
      photos: z.array(asset).max(MAX_PHOTOS, `At most ${MAX_PHOTOS} photos`).default([]),
      order,
      published: z.boolean().default(false),
    })
    // Client rule: a price or a payment plan is compulsory before a project goes live
    .refine((p) => !p.published || p.price || p.paymentPlan.length, {
      path: ['price'],
      message: 'Add a price or a payment plan before publishing',
    }),

  completedProject: z.object({
    name: text(120).min(2, 'Name is required'),
    location: text(200).default(''),
    completedIn: text(30).default(''),
    description: longText(1000).default(''),
    photos: z.array(asset).max(MAX_PHOTOS, `At most ${MAX_PHOTOS} photos`).default([]),
    socials: socialLinks,
    onHome: z.boolean().default(false),
    order,
    published: z.boolean().default(true),
  }),

  team: z.object({
    name: text(100).min(2, 'Name is required'),
    designation: text(100).default(''),
    city: text(60).default(''),
    phone: text(40).default(''),
    photo: asset.nullable().default(null),
    order,
    published: z.boolean().default(true),
  }),

  society: z.object({
    name: text(120).min(2, 'Name is required'),
    kind: z.enum(['society', 'sector']).default('society'),
    location: text(120).default(''),
    photo: asset.nullable().default(null),
    consultantName: text(100).min(2, "Consultant's name is required"),
    // Digits, spaces, dashes and a leading + only; at least 10 digits so WhatsApp and Call work
    consultantPhone: text(40)
      .refine((v) => /^\+?[\d\s-]+$/.test(v) && v.replace(/\D/g, '').length >= 10, 'Enter the full mobile number, e.g. 0300 1234567')
      .refine((v) => v.replace(/\D/g, '').length <= 15, 'This number is too long'),
    order,
    published: z.boolean().default(true),
  }),

  service: z.object({
    title: text(100).min(2, 'Title is required'),
    description: longText(1000).default(''),
    order,
    published: z.boolean().default(true),
  }),

  faq: z.object({
    question: text(300).min(5, 'Question is required'),
    answer: longText(2000).min(2, 'Answer is required'),
    order,
    published: z.boolean().default(true),
  }),

  partner: z.object({
    name: text(100).min(2, 'Name is required'),
    logo: asset.nullable().default(null),
    url: link.default(''),
    order,
    published: z.boolean().default(true),
  }),

  announcement: z.object({
    text: text(200).min(3, 'Text is required'),
    linkLabel: text(40).default(''),
    linkUrl: link.default(''),
    order,
    published: z.boolean().default(true),
  }),

  settings: z.object({
    companyName: text(120).default(''),
    legalName: text(160).default(''),
    tagline: text(200).default(''),
    whatsappNumber: z
      .string()
      .trim()
      .transform((v) => v.replace(/[^\d]/g, ''))
      .refine((v) => v === '' || (v.length >= 10 && v.length <= 15), 'Use the full number with country code, e.g. 923001234567'),
    phones: list(2, 40).default([]),
    emails: z.array(z.string().trim().email('Enter a valid email').or(z.literal(''))).max(2).default([])
      .transform((items) => items.filter(Boolean)),
    offices: z
      .array(
        z.object({
          name: text(80).default(''),
          address: text(300).default(''),
          timings: text(150).default(''),
          phone: text(40).default(''),
          mapUrl: link.default(''),
          socials: socialLinks,
        }),
      )
      .max(MAX_OFFICES, `At most ${MAX_OFFICES} offices`)
      .default([])
      .transform((items) => items.filter((o) => o.name || o.address)),
    social: z
      .object({ facebook: link, instagram: link, youtube: link, tiktok: link, linkedin: link, x: link })
      .partial()
      .default({}),
    aboutText: longText(3000).default(''),
    stats: z
      .array(z.object({ value: text(30), label: text(80) }))
      .max(6)
      .default([])
      .transform((items) => items.filter((s) => s.value && s.label)),
    owner: z
      .object({ name: text(100).default(''), title: text(120).default(''), message: longText(3000).default(''), photo: asset.nullable().default(null) })
      .default({}),
    privacyText: longText(20000).default(''),
  }),

  login: z.object({ email: z.string().trim().email(), password: z.string().min(1).max(200) }),
  password: z.object({
    current: z.string().min(1, 'Enter your current password'),
    next: z.string().min(10, 'Use at least 10 characters').max(200),
  }),
};

export { MAX_FAQS };
