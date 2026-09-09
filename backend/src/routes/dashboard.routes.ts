import { Router } from 'express';
import { getDashboardStats, getRevenueChart, getLeadsChart, getDealsChart, getSalesPerformance } from '../controllers/dashboard.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
router.use(authenticate);

router.get('/stats', getDashboardStats);
router.get('/revenue-chart', getRevenueChart);
router.get('/leads-chart', getLeadsChart);
router.get('/deals-chart', getDealsChart);
router.get('/sales-performance', getSalesPerformance);

export default router;
