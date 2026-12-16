import { Router } from 'express';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { PortalProject } from '../models/ClientPortal.js';

export const portalRouter = Router();

portalRouter.use(requireAuth);

portalRouter.get('/overview', async (req: AuthenticatedRequest, res) => {
  const projects = await PortalProject.find({ clientUserId: req.auth?.userId }).lean();
  res.json({
    scaffold: true,
    note: 'Client Portal is currently a scaffold with data models defined for Phase 2 milestone/deliverable tracking.',
    projects,
    supportedModels: [
      'PortalProject',
      'PortalMilestone',
      'PortalTask',
      'PortalDeliverable',
      'PortalDocument',
    ],
  });
});
