import mongoose from 'mongoose';
import { assetSchema, clean } from './shared.js';

const social = new mongoose.Schema({ platform: String, url: String }, { _id: false });
const office = new mongoose.Schema(
  { name: String, address: String, timings: String, phone: String, mapUrl: String, socials: { type: [social], default: [] } },
  { _id: false },
);
const stat = new mongoose.Schema({ value: String, label: String }, { _id: false });

/** One document holding site-wide details edited in Admin > Settings. */
const settingsSchema = new mongoose.Schema(
  {
    _id: { type: String, default: 'site' },
    companyName: { type: String, default: '' },
    legalName: { type: String, default: '' },
    tagline: { type: String, default: '' },
    whatsappNumber: { type: String, default: '' },
    phones: { type: [String], default: [] },
    emails: { type: [String], default: [] },
    offices: { type: [office], default: [] },
    social: {
      facebook: { type: String, default: '' },
      instagram: { type: String, default: '' },
      youtube: { type: String, default: '' },
      tiktok: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      x: { type: String, default: '' },
    },
    aboutText: { type: String, default: '' },
    stats: { type: [stat], default: [] },
    owner: {
      name: { type: String, default: '' },
      title: { type: String, default: '' },
      message: { type: String, default: '' },
      photo: { type: assetSchema, default: null },
    },
    privacyText: { type: String, default: '' },
  },
  { timestamps: true, ...clean },
);

const Settings = mongoose.model('Settings', settingsSchema);

export async function getSettings() {
  return (await Settings.findById('site')) ?? (await Settings.create({ _id: 'site' }));
}

export default Settings;
