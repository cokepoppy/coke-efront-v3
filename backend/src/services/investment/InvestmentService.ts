import { Repository } from 'typeorm';
import { AppDataSource } from '../../config/database';
import { Investment } from '../../entities/Investment';
import logger from '../../utils/logger';

export interface CreateInvestmentDTO {
  investmentCode: string;
  companyName: string;
  fundId: number;
  status?: string;
  industry: string;
  country?: string;
  investmentDate?: Date;
  cost?: number;
  fairValue?: number;
  ownershipPercentage?: number;
  roundType?: string;
  description?: string;
}

export interface UpdateInvestmentDTO extends Partial<CreateInvestmentDTO> {}

export interface InvestmentListParams {
  page?: number;
  pageSize?: number;
  fundId?: number;
  status?: string;
  industry?: string;
  search?: string;
}

export class InvestmentService {
  private investmentRepository: Repository<Investment>;

  constructor() {
    this.investmentRepository = AppDataSource.getRepository(Investment);
  }

  async getInvestments(params: InvestmentListParams = {}) {
    try {
      const { page = 1, pageSize = 20, fundId, status, industry, search } = params;

      const queryBuilder = this.investmentRepository
        .createQueryBuilder('investment')
        .leftJoinAndSelect('investment.fund', 'fund');

      if (fundId) {
        queryBuilder.andWhere('investment.fundId = :fundId', { fundId });
      }

      if (status) {
        queryBuilder.andWhere('investment.status = :status', { status });
      }

      if (industry) {
        queryBuilder.andWhere('investment.industry = :industry', { industry });
      }

      if (search) {
        queryBuilder.andWhere(
          '(investment.investmentCode LIKE :search OR investment.companyName LIKE :search)',
          { search: `%${search}%` }
        );
      }

      const [investments, total] = await queryBuilder
        .skip((page - 1) * pageSize)
        .take(pageSize)
        .orderBy('investment.createdAt', 'DESC')
        .getManyAndCount();

      logger.info('Investments retrieved', { count: investments.length, total });

      return {
        investments,
        total,
        page,
        pageSize,
      };
    } catch (error) {
      logger.error('Get investments error:', error);
      throw error;
    }
  }

  async getInvestmentById(id: number) {
    try {
      const investment = await this.investmentRepository.findOne({
        where: { id },
        relations: ['fund'],
      });

      if (!investment) {
        throw new Error('Investment not found');
      }

      logger.info('Investment retrieved', { id });
      return investment;
    } catch (error) {
      logger.error('Get investment error:', error);
      throw error;
    }
  }

  async createInvestment(data: CreateInvestmentDTO) {
    try {
      const investment = this.investmentRepository.create(data);
      const savedInvestment = await this.investmentRepository.save(investment);

      logger.info('Investment created', {
        id: savedInvestment.id,
        investmentCode: savedInvestment.investmentCode
      });
      return savedInvestment;
    } catch (error) {
      logger.error('Create investment error:', error);
      throw error;
    }
  }

  async updateInvestment(id: number, data: UpdateInvestmentDTO) {
    try {
      const investment = await this.getInvestmentById(id);
      Object.assign(investment, data);
      const updatedInvestment = await this.investmentRepository.save(investment);

      logger.info('Investment updated', { id });
      return updatedInvestment;
    } catch (error) {
      logger.error('Update investment error:', error);
      throw error;
    }
  }

  async deleteInvestment(id: number) {
    try {
      const investment = await this.getInvestmentById(id);
      await this.investmentRepository.remove(investment);

      logger.info('Investment deleted', { id });
    } catch (error) {
      logger.error('Delete investment error:', error);
      throw error;
    }
  }
}

export default new InvestmentService();
