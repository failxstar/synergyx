import mongoose, { Schema } from 'mongoose';
import {
  BUDGET_BANDS,
  CONTACT_METHODS,
  ENQUIRY_SOURCES,
  ENQUIRY_STATUSES,
  TIMELINES,
} from '@nexoracrew/shared';

export interface IEnquiry {
  referenceId: string;
  fullName: string;
  email: string;
  phone?: string;
  company?: string;
  service: string;
  budgetBand: (typeof BUDGET_BANDS)[number];
  timeline: (typeof TIMELINES)[number];
  projectDescription: string;
  preferredContact: (typeof CONTACT_METHODS)[number];
  source: (typeof ENQUIRY_SOURCES)[number];
  estimateSnapshot?: {
    minTotal: number;
    maxTotal: number;
    monthlyMin: number;
    monthlyMax: number;
    currency: 'INR' | 'USD';
    summary: string;
    breakdown: Array<{ label: string; min: number; max: number }>;
  };
  status: (typeof ENQUIRY_STATUSES)[number];
  notes?: string;
  emailDelivered: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const EnquirySchema = new Schema<IEnquiry>(
  {
    referenceId: { type: String, required: true, unique: true, index: true },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    company: { type: String, trim: true },
    service: { type: String, required: true, trim: true },
    budgetBand: { type: String, enum: BUDGET_BANDS, required: true },
    timeline: { type: String, enum: TIMELINES, required: true },
    projectDescription: { type: String, required: true },
    preferredContact: { type: String, enum: CONTACT_METHODS, required: true },
    source: { type: String, enum: ENQUIRY_SOURCES, default: 'contact_form' },
    estimateSnapshot: {
      type: {
        minTotal: Number,
        maxTotal: Number,
        monthlyMin: Number,
        monthlyMax: Number,
        currency: { type: String, enum: ['INR', 'USD'] },
        summary: String,
        breakdown: [{ label: String, min: Number, max: Number }],
      },
      required: false,
    },
    status: { type: String, enum: ENQUIRY_STATUSES, default: 'new', index: true },
    notes: { type: String, default: '' },
    emailDelivered: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Enquiry =
  (mongoose.models.Enquiry as mongoose.Model<IEnquiry>) ||
  mongoose.model<IEnquiry>('Enquiry', EnquirySchema);
