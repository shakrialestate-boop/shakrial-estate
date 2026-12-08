import mongoose from 'mongoose';

/** An uploaded file: url to show, publicId to delete it later. */
export const assetSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
    alt: { type: String, default: '' },
    blurhash: { type: String, default: '' }, // tiny placeholder shown while the photo loads
  },
  { _id: false },
);

export const MAX_PHOTOS = 8;
export const MAX_FAQS = 10;
export const MAX_OFFICES = 5;

/** JSON output: id instead of _id, no __v. */
export const clean = {
  versionKey: false,
  toJSON: {
    virtuals: true,
    transform: (_doc, ret) => {
      ret.id = String(ret._id);
      delete ret._id;
      return ret;
    },
  },
};

/** Platforms an office can link to. Keep in step with client/src/lib/social.js. */
export const SOCIAL_PLATFORMS = ['facebook', 'instagram', 'youtube', 'tiktok', 'linkedin', 'x', 'threads', 'snapchat', 'website'];
export const MAX_OFFICE_SOCIALS = 10;
export const MAX_PROJECT_LINKS = 10;
