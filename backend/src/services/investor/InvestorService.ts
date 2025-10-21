import { Repository } from 'typeorm';
import { AppDataSource } from '../../config/database';
import { Investor } from '../../entities/Investor';
import logger from '../../utils/logger';

export interface CreateInvestorDTO {
  investorCode: string;
  investorName: string;
  investorType: string;
  country?: string;
  taxId?: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  address?: string;
  accredited?: boolean;
  riskRating?: string;
}

export interface UpdateInvestorDTO extends Partial<CreateInvestorDTO> {}

export interface InvestorListParams {
  page?: number;
  pageSize?: number;
  investorType?: string;
  kycStatus?: string;
  search?: string;
}

export class InvestorService {
  private investorRepository: Repository<Investor>;

  constructor() {
    this.investorRepository = AppDataSource.getRepository(Investor);
  }

  async getInvestors(params: InvestorListParams = {}) {
    try {
      const { page = 1, pageSize = 20, investorType, kycStatus, search } = params;

      const queryBuilder = this.investorRepository.createQueryBuilder('investor');

      if (investorType) {
        queryBuilder.andWhere('investor.investorType = :investorType', { investorType });
      }

      if (kycStatus) {
        queryBuilder.andWhere('investor.kycStatus = :kycStatus', { kycStatus });
      }

      if (search) {
        queryBuilder.andWhere(
          '(investor.investorCode LIKE :search OR investor.investorName LIKE :search)',
          { search: `%${search}%` }
        );
      }

      const [investors, total] = await queryBuilder
        .skip((page - 1) * pageSize)
        .take(pageSize)
        .orderBy('investor.createdAt', 'DESC')
        .getManyAndCount();

      logger.info('Investors retrieved', { count: investors.length, total });

      return {
        investors,
        total,
        page,
        pageSize,
      };
    } catch (error) {
      logger.error('Get investors error:', error);
      throw error;
    }
  }

  async getInvestorById(id: number) {
    try {
      const investor = await this.investorRepository.findOne({
        where: { id },
      });

      if (!investor) {
        throw new Error('Investor not found');
      }

      logger.info('Investor retrieved', { id });
      return investor;
    } catch (error) {
      logger.error('Get investor error:', error);
      throw error;
    }
  }

  async createInvestor(data: CreateInvestorDTO) {
    try {
      const investor = this.investorRepository.create(data);
      const savedInvestor = await this.investorRepository.save(investor);

      logger.info('Investor created', { id: savedInvestor.id, investorCode: savedInvestor.investorCode });
      return savedInvestor;
    } catch (error) {
      logger.error('Create investor error:', error);
      throw error;
    }
  }

  async updateInvestor(id: number, data: UpdateInvestorDTO) {
    try {
      const investor = await this.getInvestorById(id);
      Object.assign(investor, data);
      const updatedInvestor = await this.investorRepository.save(investor);

      logger.info('Investor updated', { id });
      return updatedInvestor;
    } catch (error) {
      logger.error('Update investor error:', error);
      throw error;
    }
  }

  async deleteInvestor(id: number) {
    try {
      const investor = await this.getInvestorById(id);
      await this.investorRepository.remove(investor);

      logger.info('Investor deleted', { id });
    } catch (error) {
      logger.error('Delete investor error:', error);
      throw error;
    }
  }
}

export default new InvestorService();
