import { Repository } from 'typeorm';
import { AppDataSource } from '../../config/database';
import { CashFlow } from '../../entities/CashFlow';
import logger from '../../utils/logger';

export interface CreateCashFlowDTO {
  transactionCode: string;
  fundId: number;
  investorId?: number;
  type: string;
  status?: string;
  amount: number;
  currency?: string;
  transactionDate: Date;
  dueDate?: Date;
  description?: string;
  notes?: string;
}

export interface UpdateCashFlowDTO extends Partial<CreateCashFlowDTO> {}

export interface CashFlowListParams {
  page?: number;
  pageSize?: number;
  fundId?: number;
  investorId?: number;
  type?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
}

export class CashFlowService {
  private cashFlowRepository: Repository<CashFlow>;

  constructor() {
    this.cashFlowRepository = AppDataSource.getRepository(CashFlow);
  }

  async getCashFlows(params: CashFlowListParams = {}) {
    try {
      const { page = 1, pageSize = 20, fundId, investorId, type, status, startDate, endDate } = params;

      const queryBuilder = this.cashFlowRepository
        .createQueryBuilder('cashFlow')
        .leftJoinAndSelect('cashFlow.fund', 'fund')
        .leftJoinAndSelect('cashFlow.investor', 'investor');

      if (fundId) {
        queryBuilder.andWhere('cashFlow.fundId = :fundId', { fundId });
      }

      if (investorId) {
        queryBuilder.andWhere('cashFlow.investorId = :investorId', { investorId });
      }

      if (type) {
        queryBuilder.andWhere('cashFlow.type = :type', { type });
      }

      if (status) {
        queryBuilder.andWhere('cashFlow.status = :status', { status });
      }

      if (startDate) {
        queryBuilder.andWhere('cashFlow.transactionDate >= :startDate', { startDate });
      }

      if (endDate) {
        queryBuilder.andWhere('cashFlow.transactionDate <= :endDate', { endDate });
      }

      const [cashFlows, total] = await queryBuilder
        .skip((page - 1) * pageSize)
        .take(pageSize)
        .orderBy('cashFlow.transactionDate', 'DESC')
        .getManyAndCount();

      logger.info('Cash flows retrieved', { count: cashFlows.length, total });

      return {
        cashFlows,
        total,
        page,
        pageSize,
      };
    } catch (error) {
      logger.error('Get cash flows error:', error);
      throw error;
    }
  }

  async getCashFlowById(id: number) {
    try {
      const cashFlow = await this.cashFlowRepository.findOne({
        where: { id },
        relations: ['fund', 'investor'],
      });

      if (!cashFlow) {
        throw new Error('Cash flow not found');
      }

      logger.info('Cash flow retrieved', { id });
      return cashFlow;
    } catch (error) {
      logger.error('Get cash flow error:', error);
      throw error;
    }
  }

  async createCashFlow(data: CreateCashFlowDTO) {
    try {
      const cashFlow = this.cashFlowRepository.create(data);
      const savedCashFlow = await this.cashFlowRepository.save(cashFlow);

      logger.info('Cash flow created', {
        id: savedCashFlow.id,
        transactionCode: savedCashFlow.transactionCode
      });
      return savedCashFlow;
    } catch (error) {
      logger.error('Create cash flow error:', error);
      throw error;
    }
  }

  async updateCashFlow(id: number, data: UpdateCashFlowDTO) {
    try {
      const cashFlow = await this.getCashFlowById(id);
      Object.assign(cashFlow, data);
      const updatedCashFlow = await this.cashFlowRepository.save(cashFlow);

      logger.info('Cash flow updated', { id });
      return updatedCashFlow;
    } catch (error) {
      logger.error('Update cash flow error:', error);
      throw error;
    }
  }

  async deleteCashFlow(id: number) {
    try {
      const cashFlow = await this.getCashFlowById(id);
      await this.cashFlowRepository.remove(cashFlow);

      logger.info('Cash flow deleted', { id });
    } catch (error) {
      logger.error('Delete cash flow error:', error);
      throw error;
    }
  }

  async getCashFlowSummary(fundId?: number) {
    try {
      const queryBuilder = this.cashFlowRepository
        .createQueryBuilder('cashFlow')
        .select('cashFlow.type', 'type')
        .addSelect('SUM(cashFlow.amount)', 'totalAmount')
        .addSelect('COUNT(cashFlow.id)', 'count')
        .where('cashFlow.status = :status', { status: 'paid' })
        .groupBy('cashFlow.type');

      if (fundId) {
        queryBuilder.andWhere('cashFlow.fundId = :fundId', { fundId });
      }

      const summary = await queryBuilder.getRawMany();

      logger.info('Cash flow summary retrieved', { fundId });
      return summary;
    } catch (error) {
      logger.error('Get cash flow summary error:', error);
      throw error;
    }
  }
}

export default new CashFlowService();
