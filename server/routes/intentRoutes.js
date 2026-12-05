import { Router } from 'express';
import {
  adaptWorkspace,
  analyzeIntent,
  getPersonalization,
  resetPersonalizationState,
  submitFeedback,
} from '../controllers/intentController.js';

const router = Router();

router.post('/intent/analyze', analyzeIntent);
router.post('/workspace/adapt', adaptWorkspace);
router.post('/feedback', submitFeedback);
router.get('/personalization', getPersonalization);
router.post('/personalization/reset', resetPersonalizationState);

export default router;
