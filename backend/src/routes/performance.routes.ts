import { Router } from 'express';
import performanceController from '../controllers/PerformanceController';
import { authMiddleware } from '../middlewares/auth';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// GET /api/performance/funds - Get all funds performance
router.get('/funds', performanceController.getAllFundsPerformance.bind(performanceController));

// GET /api/performance/funds/:fundId - Get fund performance
router.get('/funds/:fundId', performanceController.getFundPerformance.bind(performanceController));

// GET /api/performance/investments/:investmentId - Get investment performance
router.get(
  '/investments/:investmentId',
  performanceController.getInvestmentPerformance.bind(performanceController)
);

// GET /api/performance/industry-distribution - Get industry distribution
router.get(
  '/industry-distribution',
  performanceController.getIndustryDistribution.bind(performanceController)
);

export default router;
