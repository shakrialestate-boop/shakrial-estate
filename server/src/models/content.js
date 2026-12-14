import mongoose from 'mongoose';
import { assetSchema, clean } from './shared.js';

const opts = { timestamps: true, ...clean };

export const TeamMember = mongoose.model(
  'TeamMember',
  new mongoose.Schema(
    {
      name: { type: String, required: true, trim: true },
      designation: { type: String, default: '', trim: true },
      city: { type: String, default: '', trim: true },
      phone: { type: String, default: '', trim: true },
      photo: { type: assetSchema, default: null },
      order: { type: Number, default: 0 },
      published: { type: Boolean, default: true },
    },
    opts,
  ),
);

export const Service = mongoose.model(
  'Service',
  new mongoose.Schema(
    {
      title: { type: String, required: true, trim: true },
      description: { type: String, default: '' },
      order: { type: Number, default: 0 },
      published: { type: Boolean, default: true },
    },
    opts,
  ),
);

export const Faq = mongoose.model(
  'Faq',
  new mongoose.Schema(
    {
      question: { type: String, required: true, trim: true },
      answer: { type: String, required: true },
      order: { type: Number, default: 0 },
      published: { type: Boolean, default: true },
    },
    opts,
  ),
);

export const Partner = mongoose.model(
  'Partner',
  new mongoose.Schema(
    {
      name: { type: String, required: true, trim: true },
      logo: { type: assetSchema, default: null },
      url: { type: String, default: '' },
      order: { type: Number, default: 0 },
      published: { type: Boolean, default: true },
    },
    opts,
  ),
);

export const Announcement = mongoose.model(
  'Announcement',
  new mongoose.Schema(
    {
      text: { type: String, required: true, trim: true },
      linkLabel: { type: String, default: '' },
      linkUrl: { type: String, default: '' },
      order: { type: Number, default: 0 },
      published: { type: Boolean, default: true },
    },
    opts,
  ),
);

/** Finished projects shown on the Projects page for trust. No page of their own. */
export const CompletedProject = mongoose.model(
  'CompletedProject',
  new mongoose.Schema(
    {
      name: { type: String, required: true, trim: true },
      location: { type: String, default: '', trim: true },
      completedIn: { type: String, default: '', trim: true }, // e.g. "2021"
      description: { type: String, default: '' },
      photos: { type: [assetSchema], default: [] },
      socials: { type: [new mongoose.Schema({ platform: String, url: String }, { _id: false })], default: [] },
      onHome: { type: Boolean, default: false }, // also shown on the home page
      order: { type: Number, default: 0 },
      published: { type: Boolean, default: true },
    },
    opts,
  ),
);

/**
 * A society or sector we deal in, with the consultant who handles it.
 * "Contact consultant" on the site messages this consultant, not the office number.
 */
export const Society = mongoose.model(
  'Society',
  new mongoose.Schema(
    {
      name: { type: String, required: true, trim: true },
      kind: { type: String, enum: ['society', 'sector'], default: 'society' },
      location: { type: String, default: '', trim: true }, // e.g. "Islamabad"
      photo: { type: assetSchema, default: null },
      consultantName: { type: String, required: true, trim: true },
      consultantPhone: { type: String, required: true, trim: true },
      order: { type: Number, default: 0 },
      published: { type: Boolean, default: true },
    },
    opts,
  ),
);
