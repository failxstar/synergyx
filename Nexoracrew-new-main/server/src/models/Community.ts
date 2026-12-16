import mongoose, { Schema } from 'mongoose';

export interface ICommunityEvent {
  slug: string;
  title: string;
  dateLabel: string;
  location: string;
  status: 'upcoming' | 'past';
  description: string;
}

const CommunityEventSchema = new Schema<ICommunityEvent>(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true },
    dateLabel: { type: String, required: true },
    location: { type: String, required: true },
    status: { type: String, enum: ['upcoming', 'past'], required: true },
    description: { type: String, required: true },
  },
  { timestamps: true }
);

export const CommunityEvent =
  (mongoose.models.CommunityEvent as mongoose.Model<ICommunityEvent>) ||
  mongoose.model<ICommunityEvent>('CommunityEvent', CommunityEventSchema);

export interface IEventRegistration {
  referenceId: string;
  eventId: string;
  fullName: string;
  email: string;
  organization?: string;
  role?: string;
  createdAt: Date;
}

const EventRegistrationSchema = new Schema<IEventRegistration>(
  {
    referenceId: { type: String, required: true, unique: true },
    eventId: { type: String, required: true, index: true },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    organization: { type: String, trim: true },
    role: { type: String, trim: true },
  },
  { timestamps: true }
);

export const EventRegistration =
  (mongoose.models.EventRegistration as mongoose.Model<IEventRegistration>) ||
  mongoose.model<IEventRegistration>('EventRegistration', EventRegistrationSchema);

export interface IArticle {
  slug: string;
  title: string;
  publishedDate: string;
  category: string;
  summary: string;
  content: string[];
}

const ArticleSchema = new Schema<IArticle>(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true },
    publishedDate: { type: String, required: true },
    category: { type: String, required: true },
    summary: { type: String, required: true },
    content: { type: [String], required: true },
  },
  { timestamps: true }
);

export const Article =
  (mongoose.models.Article as mongoose.Model<IArticle>) ||
  mongoose.model<IArticle>('Article', ArticleSchema);
