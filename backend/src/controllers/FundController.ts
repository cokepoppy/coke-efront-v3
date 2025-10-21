import { Request, Response } from 'express';
import fundService from '../services/fund/FundService';
import logger from '../utils/logger';

export class FundController {
  async getFunds(req: Request, res: Response) {
    try {
      const { page, pageSize, fundType, status, search } = req.query;

      const params = {
        page: page ? parseInt(page as string) : undefined,
        pageSize: pageSize ? parseInt(pageSize as string) : undefined,
        fundType: fundType as string,
        status: status as string,
        search: search as string,
      };

      const result = await fundService.getFunds(params);
      res.json(result);
    } catch (error: any) {
      logger.error('Get funds error:', error);
      res.status(500).json({ error: error.message || 'Failed to get funds' });
    }
  }

  async getFund(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const fund = await fundService.getFundById(parseInt(id));
      res.json(fund);
    } catch (error: any) {
      logger.error('Get fund error:', error);
      if (error.message === 'Fund not found') {
        res.status(404).json({ error: 'Fund not found' });
      } else {
        res.status(500).json({ error: error.message || 'Failed to get fund' });
      }
    }
  }

  async createFund(req: Request, res: Response) {
    try {
      const fund = await fundService.createFund(req.body);
      res.status(201).json(fund);
    } catch (error: any) {
      logger.error('Create fund error:', error);
      res.status(400).json({ error: error.message || 'Failed to create fund' });
    }
  }

  async updateFund(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const fund = await fundService.updateFund(parseInt(id), req.body);
      res.json(fund);
    } catch (error: any) {
      logger.error('Update fund error:', error);
      if (error.message === 'Fund not found') {
        res.status(404).json({ error: 'Fund not found' });
      } else {
        res.status(400).json({ error: error.message || 'Failed to update fund' });
      }
    }
  }

  async deleteFund(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await fundService.deleteFund(parseInt(id));
      res.status(204).send();
    } catch (error: any) {
      logger.error('Delete fund error:', error);
      if (error.message === 'Fund not found') {
        res.status(404).json({ error: 'Fund not found' });
      } else {
        res.status(500).json({ error: error.message || 'Failed to delete fund' });
      }
    }
  }
}

export default new FundController();
