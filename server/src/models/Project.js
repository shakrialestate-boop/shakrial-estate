import mongoose from 'mongoose';
import { assetSchema, clean } from './shared.js';

const projectSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    status: { type: String, default: '', trim: true },
    location: { type: String, default: '', trim: true },
    price: { type: String, default: '', trim: true },
    paymentPlan: { type: [String], default: [] },
    unitTypes: { type: [String], default: [] },
    sizes: { type: [String], default: [] },
    amenities: { type: [String], default: [] },
    description: { type: String, default: '' },
    brochure: { type: assetSchema, default: null },
    photos: { type: [assetSchema], default: [] },
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: false },
  },
  { timestamps: true, ...clean },
);

export default mongoose.model('Project', projectSchema);
