import { Repository } from 'typeorm';
import { AppDataSource } from '../../config/database';
import { Fund } from '../../entities/Fund';
import { Investment } from '../../entities/Investment';
import { CashFlow } from '../../entities/CashFlow';
import logger from '../../utils/logger';

export interface PerformanceMetrics {
  fundId: number;
  fundName: string;
  // 基础指标
  committedCapital: number;
  calledCapital: number;
  distributedCapital: number;
  nav: number;
  totalValue: number;
  // 绩效倍数
  dpi: number; // Distributions to Paid-In
  rvpi: number; // Residual Value to Paid-In
  tvpi: number; // Total Value to Paid-In
  moic: number; // Multiple on Invested Capital
  // IRR
  irr: number;
  // 投资统计
  totalInvestments: number;
  activeInvestments: number;
  exitedInvestments: number;
}

export class PerformanceService {
  private fundRepository: Repository<Fund>;
  private investmentRepository: Repository<Investment>;
  private cashFlowRepository: Repository<CashFlow>;

  constructor() {
    this.fundRepository = AppDataSource.getRepository(Fund);
    this.investmentRepository = AppDataSource.getRepository(Investment);
    this.cashFlowRepository = AppDataSource.getRepository(CashFlow);
  }

  /**
   * 计算基金绩效指标
   */
  async calculateFundPerformance(fundId: number): Promise<PerformanceMetrics> {
    try {
      const fund = await this.fundRepository.findOne({ where: { id: fundId } });
      if (!fund) {
        throw new Error('Fund not found');
      }

      // 获取投资数据
      const investments = await this.investmentRepository.find({
        where: { fundId },
      });

      const totalInvestments = investments.length;
      const activeInvestments = investments.filter(
        (inv) => inv.status === 'active' || inv.status === 'committed'
      ).length;
      const exitedInvestments = investments.filter((inv) => inv.status === 'exited').length;

      // 基础数据
      const committedCapital = Number(fund.committedCapital);
      const calledCapital = Number(fund.calledCapital);
      const distributedCapital = Number(fund.distributedCapital);
      const nav = Number(fund.nav);
      const totalValue = distributedCapital + nav;

      // 计算绩效倍数
      const dpi = calledCapital > 0 ? distributedCapital / calledCapital : 0;
      const rvpi = calledCapital > 0 ? nav / calledCapital : 0;
      const tvpi = calledCapital > 0 ? totalValue / calledCapital : 0;
      const moic = tvpi; // MOIC通常等于TVPI

      // 计算IRR（简化版本，实际应使用XIRR）
      const irr = this.calculateSimpleIRR(fund, investments);

      const metrics: PerformanceMetrics = {
        fundId: fund.id,
        fundName: fund.fundName,
        committedCapital,
        calledCapital,
        distributedCapital,
        nav,
        totalValue,
        dpi: Number(dpi.toFixed(2)),
        rvpi: Number(rvpi.toFixed(2)),
        tvpi: Number(tvpi.toFixed(2)),
        moic: Number(moic.toFixed(2)),
        irr: Number(irr.toFixed(2)),
        totalInvestments,
        activeInvestments,
        exitedInvestments,
      };

      logger.info('Fund performance calculated', { fundId, metrics });
      return metrics;
    } catch (error) {
      logger.error('Calculate fund performance error:', error);
      throw error;
    }
  }

  /**
   * 简化的IRR计算
   * 实际应用中应使用更精确的XIRR算法
   */
  private calculateSimpleIRR(fund: Fund, investments: Investment[]): number {
    try {
      // 简化计算：使用平均年化回报率
      const totalCost = investments.reduce((sum, inv) => sum + Number(inv.cost), 0);
      const totalValue = investments.reduce(
        (sum, inv) => sum + Number(inv.fairValue) + Number(inv.realizedValue),
        0
      );

      if (totalCost === 0) return 0;

      const gain = totalValue - totalCost;
      const returnRate = gain / totalCost;

      // 假设平均持有期3年
      const years = 3;
      const irr = (Math.pow(1 + returnRate, 1 / years) - 1) * 100;

      return irr;
    } catch (error) {
      logger.error('Calculate IRR error:', error);
      return 0;
    }
  }

  /**
   * 获取所有基金的绩效对比
   */
  async getAllFundsPerformance(): Promise<PerformanceMetrics[]> {
    try {
      const funds = await this.fundRepository.find();
      const performanceList: PerformanceMetrics[] = [];

      for (const fund of funds) {
        try {
          const performance = await this.calculateFundPerformance(fund.id);
          performanceList.push(performance);
        } catch (error) {
          logger.error(`Failed to calculate performance for fund ${fund.id}`, error);
        }
      }

      logger.info('All funds performance retrieved', { count: performanceList.length });
      return performanceList;
    } catch (error) {
      logger.error('Get all funds performance error:', error);
      throw error;
    }
  }

  /**
   * 计算投资组合绩效
   */
  async calculateInvestmentPerformance(investmentId: number) {
    try {
      const investment = await this.investmentRepository.findOne({
        where: { id: investmentId },
      });

      if (!investment) {
        throw new Error('Investment not found');
      }

      const cost = Number(investment.cost);
      const fairValue = Number(investment.fairValue);
      const realizedValue = Number(investment.realizedValue);
      const totalValue = fairValue + realizedValue;

      const moic = cost > 0 ? totalValue / cost : 0;
      const unrealizedGain = fairValue - cost;
      const realizedGain = realizedValue - cost;
      const totalGain = totalValue - cost;
      const returnPct = cost > 0 ? (totalGain / cost) * 100 : 0;

      const performance = {
        investmentId: investment.id,
        companyName: investment.companyName,
        cost,
        fairValue,
        realizedValue,
        totalValue,
        moic: Number(moic.toFixed(2)),
        unrealizedGain,
        realizedGain,
        totalGain,
        returnPct: Number(returnPct.toFixed(2)),
      };

      logger.info('Investment performance calculated', { investmentId });
      return performance;
    } catch (error) {
      logger.error('Calculate investment performance error:', error);
      throw error;
    }
  }

  /**
   * 获取行业分布统计
   */
  async getIndustryDistribution(fundId?: number) {
    try {
      const queryBuilder = this.investmentRepository
        .createQueryBuilder('investment')
        .select('investment.industry', 'industry')
        .addSelect('COUNT(investment.id)', 'count')
        .addSelect('SUM(investment.cost)', 'totalCost')
        .addSelect('SUM(investment.fairValue)', 'totalFairValue')
        .groupBy('investment.industry');

      if (fundId) {
        queryBuilder.where('investment.fundId = :fundId', { fundId });
      }

      const distribution = await queryBuilder.getRawMany();

      logger.info('Industry distribution retrieved', { fundId });
      return distribution;
    } catch (error) {
      logger.error('Get industry distribution error:', error);
      throw error;
    }
  }
}

export default new PerformanceService();
