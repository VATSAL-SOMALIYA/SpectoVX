import { Router } from 'express';
import {
  getFailedTransactions,
  getPendingTransactions,
  getTransactions,
  resolveTransaction,
  retryTransaction,
} from '../controllers/transactionController.js';

const router = Router();

router.get('/', getTransactions);
router.get('/failed', getFailedTransactions);
router.get('/pending', getPendingTransactions);
router.post('/:id/retry', retryTransaction);
router.patch('/:id/resolve', resolveTransaction);

export default router;
