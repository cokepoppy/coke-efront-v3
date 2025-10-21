import { Request, Response } from 'express';
import investorService from '../services/investor/InvestorService';
import logger from '../utils/logger';

export class InvestorController {
  async getInvestors(req: Request, res: Response) {
    try {
      const { page, pageSize, investorType, kycStatus, search } = req.query;

      const params = {
        page: page ? parseInt(page as string) : undefined,
        pageSize: pageSize ? parseInt(pageSize as string) : undefined,
        investorType: investorType as string,
        kycStatus: kycStatus as string,
        search: search as string,
      };

      const result = await investorService.getInvestors(params);
      res.json(result);
    } catch (error: any) {
      logger.error('Get investors error:', error);
      res.status(500).json({ error: error.message || 'Failed to get investors' });
    }
  }

  async getInvestor(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const investor = await investorService.getInvestorById(parseInt(id));
      res.json(investor);
    } catch (error: any) {
      logger.error('Get investor error:', error);
      if (error.message === 'Investor not found') {
        res.status(404).json({ error: 'Investor not found' });
      } else {
        res.status(500).json({ error: error.message || 'Failed to get investor' });
      }
    }
  }

  async createInvestor(req: Request, res: Response) {
    try {
      const investor = await investorService.createInvestor(req.body);
      res.status(201).json(investor);
    } catch (error: any) {
      logger.error('Create investor error:', error);
      res.status(400).json({ error: error.message || 'Failed to create investor' });
    }
  }

  async updateInvestor(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const investor = await investorService.updateInvestor(parseInt(id), req.body);
      res.json(investor);
    } catch (error: any) {
      logger.error('Update investor error:', error);
      if (error.message === 'Investor not found') {
        res.status(404).json({ error: 'Investor not found' });
      } else {
        res.status(400).json({ error: error.message || 'Failed to update investor' });
      }
    }
  }

  async deleteInvestor(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await investorService.deleteInvestor(parseInt(id));
      res.status(204).send();
    } catch (error: any) {
      logger.error('Delete investor error:', error);
      if (error.message === 'Investor not found') {
        res.status(404).json({ error: 'Investor not found' });
      } else {
        res.status(500).json({ error: error.message || 'Failed to delete investor' });
      }
    }
  }
}

export default new InvestorController();
