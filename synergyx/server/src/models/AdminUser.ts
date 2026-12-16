import mongoose, { Schema } from 'mongoose';

export interface IAdminUser {
  email: string;
  name: string;
  passwordHash: string;
  role: 'admin' | 'client';
  createdAt: Date;
  updatedAt: Date;
}

const AdminUserSchema = new Schema<IAdminUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['admin', 'client'], default: 'admin', required: true },
  },
  { timestamps: true }
);

export const AdminUser =
  (mongoose.models.AdminUser as mongoose.Model<IAdminUser>) ||
  mongoose.model<IAdminUser>('AdminUser', AdminUserSchema);
