import { Router } from 'express';
import { getLeads, getLead, createLead, updateLead, deleteLead, convertLead } from '../controllers/leads.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();
router.use(authenticate);

router.get('/', getLeads);
router.get('/:id', getLead);
router.post('/', createLead);
router.put('/:id', updateLead);
router.delete('/:id', authorize('ADMIN', 'MANAGER'), deleteLead);
router.post('/:id/convert', convertLead);

export default router;
