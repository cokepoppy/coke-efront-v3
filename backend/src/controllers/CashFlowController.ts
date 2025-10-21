import { Request, Response } from 'express';
import cashFlowService from '../services/cashflow/CashFlowService';
import logger from '../utils/logger';

export class CashFlowController {
  async getCashFlows(req: Request, res: Response) {
    try {
      const { page, pageSize, fundId, investorId, type, status, startDate, endDate } = req.query;

      const params = {
        page: page ? parseInt(page as string) : undefined,
        pageSize: pageSize ? parseInt(pageSize as string) : undefined,
        fundId: fundId ? parseInt(fundId as string) : undefined,
        investorId: investorId ? parseInt(investorId as string) : undefined,
        type: type as string,
        status: status as string,
        startDate: startDate as string,
        endDate: endDate as string,
      };

      const result = await cashFlowService.getCashFlows(params);
      res.json(result);
    } catch (error: any) {
      logger.error('Get cash flows error:', error);
      res.status(500).json({ error: error.message || 'Failed to get cash flows' });
    }
  }

  async getCashFlow(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const cashFlow = await cashFlowService.getCashFlowById(parseInt(id));
      res.json(cashFlow);
    } catch (error: any) {
      logger.error('Get cash flow error:', error);
      if (error.message === 'Cash flow not found') {
        res.status(404).json({ error: 'Cash flow not found' });
      } else {
        res.status(500).json({ error: error.message || 'Failed to get cash flow' });
      }
    }
  }

  async createCashFlow(req: Request, res: Response) {
    try {
      const cashFlow = await cashFlowService.createCashFlow(req.body);
      res.status(201).json(cashFlow);
    } catch (error: any) {
      logger.error('Create cash flow error:', error);
      res.status(400).json({ error: error.message || 'Failed to create cash flow' });
    }
  }

  async updateCashFlow(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const cashFlow = await cashFlowService.updateCashFlow(parseInt(id), req.body);
      res.json(cashFlow);
    } catch (error: any) {
      logger.error('Update cash flow error:', error);
      if (error.message === 'Cash flow not found') {
        res.status(404).json({ error: 'Cash flow not found' });
      } else {
        res.status(400).json({ error: error.message || 'Failed to update cash flow' });
      }
    }
  }

  async deleteCashFlow(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await cashFlowService.deleteCashFlow(parseInt(id));
      res.status(204).send();
    } catch (error: any) {
      logger.error('Delete cash flow error:', error);
      if (error.message === 'Cash flow not found') {
        res.status(404).json({ error: 'Cash flow not found' });
      } else {
        res.status(500).json({ error: error.message || 'Failed to delete cash flow' });
      }
    }
  }

  async getCashFlowSummary(req: Request, res: Response) {
    try {
      const { fundId } = req.query;
      const summary = await cashFlowService.getCashFlowSummary(
        fundId ? parseInt(fundId as string) : undefined
      );
      res.json(summary);
    } catch (error: any) {
      logger.error('Get cash flow summary error:', error);
      res.status(500).json({ error: error.message || 'Failed to get cash flow summary' });
    }
  }
}

export default new CashFlowController();
