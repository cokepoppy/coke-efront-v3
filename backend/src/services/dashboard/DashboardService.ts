import { Repository } from 'typeorm';
import { AppDataSource } from '../../config/database';
import { Fund } from '../../entities/Fund';
import { Investment } from '../../entities/Investment';
import { Investor } from '../../entities/Investor';
import { CashFlow } from '../../entities/CashFlow';
import logger from '../../utils/logger';

export interface DashboardStats {
  overview: {
    totalFunds: number;
    totalInvestors: number;
    totalInvestments: number;
    aum: number; // Assets Under Management
    totalCommitted: number;
    totalCalled: number;
    totalDistributed: number;
    totalNAV: number;
  };
  performance: {
    averageTVPI: number;
    averageDPI: number;
    averageRVPI: number;
    totalReturn: number;
    totalReturnPct: number;
  };
  investments: {
    active: number;
    pipeline: number;
    exited: number;
    writtenOff: number;
  };
  recentActivities: any[];
}

export class DashboardService {
  private fundRepository: Repository<Fund>;
  private investmentRepository: Repository<Investment>;
  private investorRepository: Repository<Investor>;
  private cashFlowRepository: Repository<CashFlow>;

  constructor() {
    this.fundRepository = AppDataSource.getRepository(Fund);
    this.investmentRepository = AppDataSource.getRepository(Investment);
    this.investorRepository = AppDataSource.getRepository(Investor);
    this.cashFlowRepository = AppDataSource.getRepository(CashFlow);
  }

  async getDashboardStats(): Promise<DashboardStats> {
    try {
      // 概览统计
      const totalFunds = await this.fundRepository.count();
      const totalInvestors = await this.investorRepository.count();
      const totalInvestments = await this.investmentRepository.count();

      // 资金统计
      const funds = await this.fundRepository.find();
      const totalCommitted = funds.reduce((sum, f) => sum + Number(f.committedCapital), 0);
      const totalCalled = funds.reduce((sum, f) => sum + Number(f.calledCapital), 0);
      const totalDistributed = funds.reduce((sum, f) => sum + Number(f.distributedCapital), 0);
      const totalNAV = funds.reduce((sum, f) => sum + Number(f.nav), 0);
      const aum = totalNAV + totalDistributed;

      // 绩效统计
      const totalValue = totalDistributed + totalNAV;
      const averageTVPI = totalCalled > 0 ? totalValue / totalCalled : 0;
      const averageDPI = totalCalled > 0 ? totalDistributed / totalCalled : 0;
      const averageRVPI = totalCalled > 0 ? totalNAV / totalCalled : 0;
      const totalReturn = totalValue - totalCalled;
      const totalReturnPct = totalCalled > 0 ? (totalReturn / totalCalled) * 100 : 0;

      // 投资统计
      const investmentStats = await this.investmentRepository
        .createQueryBuilder('investment')
        .select('investment.status', 'status')
        .addSelect('COUNT(investment.id)', 'count')
        .groupBy('investment.status')
        .getRawMany();

      const investments = {
        active: 0,
        pipeline: 0,
        exited: 0,
        writtenOff: 0,
      };

      investmentStats.forEach((stat) => {
        const count = parseInt(stat.count);
        switch (stat.status) {
          case 'active':
          case 'committed':
            investments.active += count;
            break;
          case 'pipeline':
            investments.pipeline = count;
            break;
          case 'exited':
            investments.exited = count;
            break;
          case 'written_off':
            investments.writtenOff = count;
            break;
        }
      });

      // 最近活动（最近创建的10条记录）
      const recentActivities = await this.getRecentActivities();

      const stats: DashboardStats = {
        overview: {
          totalFunds,
          totalInvestors,
          totalInvestments,
          aum,
          totalCommitted,
          totalCalled,
          totalDistributed,
          totalNAV,
        },
        performance: {
          averageTVPI: Number(averageTVPI.toFixed(2)),
          averageDPI: Number(averageDPI.toFixed(2)),
          averageRVPI: Number(averageRVPI.toFixed(2)),
          totalReturn,
          totalReturnPct: Number(totalReturnPct.toFixed(2)),
        },
        investments,
        recentActivities,
      };

      logger.info('Dashboard stats retrieved');
      return stats;
    } catch (error) {
      logger.error('Get dashboard stats error:', error);
      throw error;
    }
  }

  async getRecentActivities() {
    try {
      const activities = [];

      // 最近的基金
      const recentFunds = await this.fundRepository.find({
        order: { createdAt: 'DESC' },
        take: 3,
      });

      recentFunds.forEach((fund) => {
        activities.push({
          type: 'fund_created',
          title: `创建基金: ${fund.fundName}`,
          time: fund.createdAt,
          icon: 'Folder',
          color: 'primary',
        });
      });

      // 最近的投资
      const recentInvestments = await this.investmentRepository.find({
        order: { createdAt: 'DESC' },
        take: 3,
      });

      recentInvestments.forEach((inv) => {
        activities.push({
          type: 'investment_created',
          title: `新增投资: ${inv.companyName}`,
          time: inv.createdAt,
          icon: 'TrendCharts',
          color: 'success',
        });
      });

      // 最近的投资者
      const recentInvestors = await this.investorRepository.find({
        order: { createdAt: 'DESC' },
        take: 2,
      });

      recentInvestors.forEach((investor) => {
        activities.push({
          type: 'investor_created',
          title: `新增投资者: ${investor.investorName}`,
          time: investor.createdAt,
          icon: 'User',
          color: 'warning',
        });
      });

      // 按时间排序
      activities.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());

      return activities.slice(0, 10);
    } catch (error) {
      logger.error('Get recent activities error:', error);
      return [];
    }
  }

  async getChartData() {
    try {
      // 基金趋势数据（模拟数据，实际应从历史记录中获取）
      const funds = await this.fundRepository.find();
      const fundTrend = funds.map((fund) => ({
        fundName: fund.fundName,
        nav: Number(fund.nav),
        tvpi: Number(fund.calledCapital) > 0
          ? (Number(fund.nav) + Number(fund.distributedCapital)) / Number(fund.calledCapital)
          : 0,
      }));

      // 行业分布
      const industryDistribution = await this.investmentRepository
        .createQueryBuilder('investment')
        .select('investment.industry', 'name')
        .addSelect('COUNT(investment.id)', 'value')
        .groupBy('investment.industry')
        .getRawMany();

      // 投资阶段分布
      const stageDistribution = await this.investmentRepository
        .createQueryBuilder('investment')
        .select('investment.status', 'name')
        .addSelect('COUNT(investment.id)', 'value')
        .groupBy('investment.status')
        .getRawMany();

      logger.info('Chart data retrieved');
      return {
        fundTrend,
        industryDistribution,
        stageDistribution,
      };
    } catch (error) {
      logger.error('Get chart data error:', error);
      throw error;
    }
  }
}

export default new DashboardService();
