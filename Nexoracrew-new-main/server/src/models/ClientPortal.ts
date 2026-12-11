import mongoose, { Schema, type Types } from 'mongoose';

/**
 * Client Portal Scaffold Models (Phase 2 implementation target)
 * Covers: projects, milestones, tasks, deliverables, feedback, approvals, documents.
 */

const PortalProjectSchema = new Schema(
  {
    clientUserId: { type: Schema.Types.ObjectId, ref: 'AdminUser', required: true, index: true },
    title: { type: String, required: true },
    code: { type: String, required: true, unique: true },
    stage: {
      type: String,
      enum: ['Discover', 'Strategise', 'Design', 'Engineer', 'Launch & Evolve'],
      default: 'Discover',
    },
    status: { type: String, enum: ['active', 'paused', 'completed'], default: 'active' },
  },
  { timestamps: true }
);

const PortalMilestoneSchema = new Schema(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'PortalProject', required: true, index: true },
    title: { type: String, required: true },
    dueDate: { type: Date },
    status: { type: String, enum: ['pending', 'in_progress', 'completed'], default: 'pending' },
  },
  { timestamps: true }
);

const PortalTaskSchema = new Schema(
  {
    milestoneId: {
      type: Schema.Types.ObjectId,
      ref: 'PortalMilestone',
      required: true,
      index: true,
    },
    title: { type: String, required: true },
    done: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const PortalDeliverableSchema = new Schema(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'PortalProject', required: true, index: true },
    title: { type: String, required: true },
    artifactUrl: { type: String },
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'changes_requested'],
      default: 'pending',
    },
    feedbackNotes: { type: String, default: '' },
  },
  { timestamps: true }
);

const PortalDocumentSchema = new Schema(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'PortalProject', required: true, index: true },
    title: { type: String, required: true },
    storageKey: { type: String, required: true },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'AdminUser' },
  },
  { timestamps: true }
);

export interface IPortalProject {
  clientUserId: Types.ObjectId;
  title: string;
  code: string;
  stage: string;
  status: string;
}

export const PortalProject =
  mongoose.models.PortalProject || mongoose.model('PortalProject', PortalProjectSchema);
export const PortalMilestone =
  mongoose.models.PortalMilestone || mongoose.model('PortalMilestone', PortalMilestoneSchema);
export const PortalTask =
  mongoose.models.PortalTask || mongoose.model('PortalTask', PortalTaskSchema);
export const PortalDeliverable =
  mongoose.models.PortalDeliverable || mongoose.model('PortalDeliverable', PortalDeliverableSchema);
export const PortalDocument =
  mongoose.models.PortalDocument || mongoose.model('PortalDocument', PortalDocumentSchema);
