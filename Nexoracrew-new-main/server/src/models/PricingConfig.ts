import mongoose, { Schema } from 'mongoose';
import type { PricingRules } from '@nexoracrew/shared';

export interface IPricingConfig {
  key: string;
  rules: PricingRules;
  updatedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PricingConfigSchema = new Schema<IPricingConfig>(
  {
    key: { type: String, required: true, unique: true, default: 'default' },
    rules: { type: Schema.Types.Mixed, required: true },
    updatedBy: { type: String },
  },
  { timestamps: true }
);

export const PricingConfig =
  (mongoose.models.PricingConfig as mongoose.Model<IPricingConfig>) ||
  mongoose.model<IPricingConfig>('PricingConfig', PricingConfigSchema);
