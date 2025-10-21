import { Request, Response } from 'express';
import dashboardService from '../services/dashboard/DashboardService';
import logger from '../utils/logger';

export class DashboardController {
  async getStats(req: Request, res: Response) {
    try {
      const stats = await dashboardService.getDashboardStats();
      res.json(stats);
    } catch (error: any) {
      logger.error('Get dashboard stats error:', error);
      res.status(500).json({ error: error.message || 'Failed to get dashboard stats' });
    }
  }

  async getChartData(req: Request, res: Response) {
    try {
      const chartData = await dashboardService.getChartData();
      res.json(chartData);
    } catch (error: any) {
      logger.error('Get chart data error:', error);
      res.status(500).json({ error: error.message || 'Failed to get chart data' });
    }
  }
}

export default new DashboardController();
