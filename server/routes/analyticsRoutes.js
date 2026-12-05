import { Router } from 'express';
import {
  getFailureAnalytics,
  getOverviewAnalytics,
  getRevenueAnalytics,
} from '../controllers/analyticsController.js';

const router = Router();

router.get('/overview', getOverviewAnalytics);
router.get('/revenue', getRevenueAnalytics);
router.get('/failures', getFailureAnalytics);

export default router;
