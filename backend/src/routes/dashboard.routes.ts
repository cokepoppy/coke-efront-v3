import { Router } from 'express';
import dashboardController from '../controllers/DashboardController';
import { authMiddleware } from '../middlewares/auth';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// GET /api/dashboard/stats - Get dashboard statistics
router.get('/stats', dashboardController.getStats.bind(dashboardController));

// GET /api/dashboard/charts - Get chart data
router.get('/charts', dashboardController.getChartData.bind(dashboardController));

export default router;
