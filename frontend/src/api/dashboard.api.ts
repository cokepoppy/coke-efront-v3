import { get } from './client';

export interface DashboardStats {
  overview: {
    totalFunds: number;
    totalInvestors: number;
    totalInvestments: number;
    aum: number;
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
  recentActivities: Array<{
    type: string;
    title: string;
    time: string;
    icon: string;
    color: string;
  }>;
}

export interface ChartData {
  fundTrend: Array<{
    fundName: string;
    nav: number;
    tvpi: number;
  }>;
  industryDistribution: Array<{
    name: string;
    value: number;
  }>;
  stageDistribution: Array<{
    name: string;
    value: number;
  }>;
}

export const dashboardApi = {
  // 获取仪表盘统计数据
  getStats: (): Promise<DashboardStats> => {
    return get<DashboardStats>('/dashboard/stats');
  },

  // 获取图表数据
  getChartData: (): Promise<ChartData> => {
    return get<ChartData>('/dashboard/charts');
  },
};
