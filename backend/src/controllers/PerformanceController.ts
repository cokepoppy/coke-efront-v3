import { Request, Response } from 'express';
import performanceService from '../services/performance/PerformanceService';
import logger from '../utils/logger';

export class PerformanceController {
  async getFundPerformance(req: Request, res: Response) {
    try {
      const { fundId } = req.params;
      const performance = await performanceService.calculateFundPerformance(parseInt(fundId));
      res.json(performance);
    } catch (error: any) {
      logger.error('Get fund performance error:', error);
      if (error.message === 'Fund not found') {
        res.status(404).json({ error: 'Fund not found' });
      } else {
        res.status(500).json({ error: error.message || 'Failed to get fund performance' });
      }
    }
  }

  async getAllFundsPerformance(req: Request, res: Response) {
    try {
      const performanceList = await performanceService.getAllFundsPerformance();
      res.json(performanceList);
    } catch (error: any) {
      logger.error('Get all funds performance error:', error);
      res.status(500).json({ error: error.message || 'Failed to get funds performance' });
    }
  }

  async getInvestmentPerformance(req: Request, res: Response) {
    try {
      const { investmentId } = req.params;
      const performance = await performanceService.calculateInvestmentPerformance(
        parseInt(investmentId)
      );
      res.json(performance);
    } catch (error: any) {
      logger.error('Get investment performance error:', error);
      if (error.message === 'Investment not found') {
        res.status(404).json({ error: 'Investment not found' });
      } else {
        res.status(500).json({ error: error.message || 'Failed to get investment performance' });
      }
    }
  }

  async getIndustryDistribution(req: Request, res: Response) {
    try {
      const { fundId } = req.query;
      const distribution = await performanceService.getIndustryDistribution(
        fundId ? parseInt(fundId as string) : undefined
      );
      res.json(distribution);
    } catch (error: any) {
      logger.error('Get industry distribution error:', error);
      res.status(500).json({ error: error.message || 'Failed to get industry distribution' });
    }
  }
}

export default new PerformanceController();
