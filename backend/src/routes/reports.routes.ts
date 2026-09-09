import { Router } from 'express';
import { getRevenueReport, getLeadConversionReport, getPipelineReport, getSalespersonReport, getCustomerGrowthReport } from '../controllers/reports.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();
router.use(authenticate, authorize('ADMIN', 'MANAGER'));

router.get('/revenue', getRevenueReport);
router.get('/lead-conversion', getLeadConversionReport);
router.get('/pipeline', getPipelineReport);
router.get('/salesperson', getSalespersonReport);
router.get('/customer-growth', getCustomerGrowthReport);

export default router;
