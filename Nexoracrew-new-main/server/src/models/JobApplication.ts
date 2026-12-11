import mongoose, { Schema } from 'mongoose';
import { APPLICATION_STATUSES } from '@nexoracrew/shared';

export interface IJobApplication {
  referenceId: string;
  fullName: string;
  email: string;
  phone: string;
  roleSlug: string;
  roleTitle: string;
  portfolioUrl?: string;
  coverNote: string;
  resumeFileKey?: string;
  resumeOriginalName?: string;
  resumeMimeType?: string;
  resumeSizeBytes?: number;
  status: (typeof APPLICATION_STATUSES)[number];
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const JobApplicationSchema = new Schema<IJobApplication>(
  {
    referenceId: { type: String, required: true, unique: true, index: true },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    roleSlug: { type: String, required: true, trim: true },
    roleTitle: { type: String, required: true, trim: true },
    portfolioUrl: { type: String, trim: true },
    coverNote: { type: String, required: true },
    resumeFileKey: { type: String },
    resumeOriginalName: { type: String },
    resumeMimeType: { type: String },
    resumeSizeBytes: { type: Number },
    status: { type: String, enum: APPLICATION_STATUSES, default: 'received', index: true },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

export const JobApplication =
  (mongoose.models.JobApplication as mongoose.Model<IJobApplication>) ||
  mongoose.model<IJobApplication>('JobApplication', JobApplicationSchema);
