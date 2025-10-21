import { Repository } from 'typeorm';
import { AppDataSource } from '../../config/database';
import { Fund } from '../../entities/Fund';
import logger from '../../utils/logger';

export interface CreateFundDTO {
  fundCode: string;
  fundName: string;
  fundType: string;
  status?: string;
  currency?: string;
  targetSize?: number;
  inceptionDate?: Date;
  terminationDate?: Date;
  managementFeeRate?: number;
  carryRate?: number;
  hurdleRate?: number;
  fundManagerId?: number;
  vintageYear?: number;
  description?: string;
}

export interface UpdateFundDTO extends Partial<CreateFundDTO> {}

export interface FundListParams {
  page?: number;
  pageSize?: number;
  fundType?: string;
  status?: string;
  search?: string;
}

export class FundService {
  private fundRepository: Repository<Fund>;

  constructor() {
    this.fundRepository = AppDataSource.getRepository(Fund);
  }

  async getFunds(params: FundListParams = {}) {
    try {
      const { page = 1, pageSize = 20, fundType, status, search } = params;

      const queryBuilder = this.fundRepository.createQueryBuilder('fund');

      if (fundType) {
        queryBuilder.andWhere('fund.fundType = :fundType', { fundType });
      }

      if (status) {
        queryBuilder.andWhere('fund.status = :status', { status });
      }

      if (search) {
        queryBuilder.andWhere(
          '(fund.fundCode LIKE :search OR fund.fundName LIKE :search)',
          { search: `%${search}%` }
        );
      }

      const [funds, total] = await queryBuilder
        .skip((page - 1) * pageSize)
        .take(pageSize)
        .orderBy('fund.createdAt', 'DESC')
        .getManyAndCount();

      logger.info('Funds retrieved', { count: funds.length, total });

      return {
        funds,
        total,
        page,
        pageSize,
      };
    } catch (error) {
      logger.error('Get funds error:', error);
      throw error;
    }
  }

  async getFundById(id: number) {
    try {
      const fund = await this.fundRepository.findOne({
        where: { id },
        relations: ['fundManager'],
      });

      if (!fund) {
        throw new Error('Fund not found');
      }

      logger.info('Fund retrieved', { id });
      return fund;
    } catch (error) {
      logger.error('Get fund error:', error);
      throw error;
    }
  }

  async createFund(data: CreateFundDTO) {
    try {
      const fund = this.fundRepository.create(data);
      const savedFund = await this.fundRepository.save(fund);

      logger.info('Fund created', { id: savedFund.id, fundCode: savedFund.fundCode });
      return savedFund;
    } catch (error) {
      logger.error('Create fund error:', error);
      throw error;
    }
  }

  async updateFund(id: number, data: UpdateFundDTO) {
    try {
      const fund = await this.getFundById(id);
      Object.assign(fund, data);
      const updatedFund = await this.fundRepository.save(fund);

      logger.info('Fund updated', { id });
      return updatedFund;
    } catch (error) {
      logger.error('Update fund error:', error);
      throw error;
    }
  }

  async deleteFund(id: number) {
    try {
      const fund = await this.getFundById(id);
      await this.fundRepository.remove(fund);

      logger.info('Fund deleted', { id });
    } catch (error) {
      logger.error('Delete fund error:', error);
      throw error;
    }
  }
}

export default new FundService();
