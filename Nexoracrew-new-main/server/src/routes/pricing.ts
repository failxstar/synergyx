import { Router } from 'express';
import { DEFAULT_PRICING_RULES } from '@nexoracrew/shared';
import { PricingConfig } from '../models/PricingConfig.js';

export const pricingRouter = Router();

pricingRouter.get('/', async (_req, res) => {
  const doc = await PricingConfig.findOne({ key: 'default' }).lean();
  res.json({
    rules: doc?.rules ?? DEFAULT_PRICING_RULES,
    updatedAt: doc?.updatedAt ?? null,
    disclaimer: 'Indicative estimate, not a binding quotation.',
  });
});
