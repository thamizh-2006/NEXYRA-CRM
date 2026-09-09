import { Router } from 'express';
import { getDeals, getDeal, createDeal, updateDeal, deleteDeal, getPipelineStats } from '../controllers/deals.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();
router.use(authenticate);

router.get('/pipeline-stats', getPipelineStats);
router.get('/', getDeals);
router.get('/:id', getDeal);
router.post('/', createDeal);
router.put('/:id', updateDeal);
router.delete('/:id', authorize('ADMIN', 'MANAGER'), deleteDeal);

export default router;
