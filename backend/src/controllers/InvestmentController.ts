import { Request, Response } from 'express';
import investmentService from '../services/investment/InvestmentService';
import logger from '../utils/logger';

export class InvestmentController {
  async getInvestments(req: Request, res: Response) {
    try {
      const { page, pageSize, fundId, status, industry, search } = req.query;

      const params = {
        page: page ? parseInt(page as string) : undefined,
        pageSize: pageSize ? parseInt(pageSize as string) : undefined,
        fundId: fundId ? parseInt(fundId as string) : undefined,
        status: status as string,
        industry: industry as string,
        search: search as string,
      };

      const result = await investmentService.getInvestments(params);
      res.json(result);
    } catch (error: any) {
      logger.error('Get investments error:', error);
      res.status(500).json({ error: error.message || 'Failed to get investments' });
    }
  }

  async getInvestment(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const investment = await investmentService.getInvestmentById(parseInt(id));
      res.json(investment);
    } catch (error: any) {
      logger.error('Get investment error:', error);
      if (error.message === 'Investment not found') {
        res.status(404).json({ error: 'Investment not found' });
      } else {
        res.status(500).json({ error: error.message || 'Failed to get investment' });
      }
    }
  }

  async createInvestment(req: Request, res: Response) {
    try {
      const investment = await investmentService.createInvestment(req.body);
      res.status(201).json(investment);
    } catch (error: any) {
      logger.error('Create investment error:', error);
      res.status(400).json({ error: error.message || 'Failed to create investment' });
    }
  }

  async updateInvestment(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const investment = await investmentService.updateInvestment(parseInt(id), req.body);
      res.json(investment);
    } catch (error: any) {
      logger.error('Update investment error:', error);
      if (error.message === 'Investment not found') {
        res.status(404).json({ error: 'Investment not found' });
      } else {
        res.status(400).json({ error: error.message || 'Failed to update investment' });
      }
    }
  }

  async deleteInvestment(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await investmentService.deleteInvestment(parseInt(id));
      res.status(204).send();
    } catch (error: any) {
      logger.error('Delete investment error:', error);
      if (error.message === 'Investment not found') {
        res.status(404).json({ error: 'Investment not found' });
      } else {
        res.status(500).json({ error: error.message || 'Failed to delete investment' });
      }
    }
  }
}

export default new InvestmentController();
