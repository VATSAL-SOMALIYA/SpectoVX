import { Router } from 'express';
import {
  acknowledgeEvent,
  escalateIncident,
  generateIncidentReport,
  getEvents,
} from '../controllers/eventsController.js';

const router = Router();

router.get('/', getEvents);
router.patch('/:id/acknowledge', acknowledgeEvent);
router.post('/escalate', escalateIncident);
router.post('/report', generateIncidentReport);

export default router;
