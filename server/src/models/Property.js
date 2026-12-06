import mongoose from 'mongoose';
import { assetSchema, clean } from './shared.js';
import { nextSequence } from './Counter.js';

const propertySchema = new mongoose.Schema(
  {
    // Public property ID shown on the site and in WhatsApp messages, e.g. SH-1001
    ref: { type: String, unique: true, index: true },
    title: { type: String, required: true, trim: true },
    purpose: { type: String, enum: ['sale', 'rent'], required: true },
    type: { type: String, enum: ['house', 'apartment', 'plot', 'commercial'], required: true },
    city: { type: String, required: true, trim: true },
    society: { type: String, default: '', trim: true },
    size: { type: String, default: '', trim: true },
    beds: { type: Number, default: null },
    baths: { type: Number, default: null },
    price: { type: Number, default: null }, // PKR; null shows "Price on Call"
    description: { type: String, default: '' },
    features: { type: [String], default: [] },
    mapUrl: { type: String, default: '' },
    photos: { type: [assetSchema], default: [] },
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: true },
    isSample: { type: Boolean, default: false },
  },
  { timestamps: true, ...clean },
);

propertySchema.pre('save', async function assignRef() {
  if (!this.ref) this.ref = `SH-${1000 + (await nextSequence('property'))}`;
});

export default mongoose.model('Property', propertySchema);
