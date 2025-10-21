<template>
  <div class="dashboard" v-loading="loading">
    <div class="page-header">
      <h1>Dashboard</h1>
    </div>

    <!-- Stats Cards -->
    <el-row :gutter="24" class="stats-row">
      <el-col :xs="24" :sm="12" :lg="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #ecfdf5">
              <el-icon :size="32" color="#10b981"><TrendCharts /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ formatCurrency(stats?.overview.aum || 0) }}</div>
              <div class="stat-label">Total AUM</div>
              <div class="stat-change positive" v-if="stats?.performance.totalReturnPct">
                {{ stats.performance.totalReturnPct > 0 ? '↑' : '↓' }} {{ Math.abs(stats.performance.totalReturnPct) }}%
              </div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :lg="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #eff6ff">
              <el-icon :size="32" color="#3b82f6"><Folder /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats?.overview.totalFunds || 0 }}</div>
              <div class="stat-label">Total Funds</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :lg="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #fef3c7">
              <el-icon :size="32" color="#f59e0b"><Briefcase /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats?.overview.totalInvestments || 0 }}</div>
              <div class="stat-label">Total Investments</div>
              <div class="stat-detail">
                {{ stats?.investments.active || 0 }} Active
              </div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :lg="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #f3e8ff">
              <el-icon :size="32" color="#8b5cf6"><User /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats?.overview.totalInvestors || 0 }}</div>
              <div class="stat-label">Total Investors</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- Performance Metrics -->
    <el-row :gutter="24" class="mt-lg">
      <el-col :span="24">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>Performance Metrics</span>
            </div>
          </template>
          <el-row :gutter="24">
            <el-col :xs="24" :sm="12" :lg="6">
              <div class="metric-item">
                <div class="metric-label">TVPI</div>
                <div class="metric-value">{{ stats?.performance.averageTVPI?.toFixed(2) || '0.00' }}x</div>
              </div>
            </el-col>
            <el-col :xs="24" :sm="12" :lg="6">
              <div class="metric-item">
                <div class="metric-label">DPI</div>
                <div class="metric-value">{{ stats?.performance.averageDPI?.toFixed(2) || '0.00' }}x</div>
              </div>
            </el-col>
            <el-col :xs="24" :sm="12" :lg="6">
              <div class="metric-item">
                <div class="metric-label">RVPI</div>
                <div class="metric-value">{{ stats?.performance.averageRVPI?.toFixed(2) || '0.00' }}x</div>
              </div>
            </el-col>
            <el-col :xs="24" :sm="12" :lg="6">
              <div class="metric-item">
                <div class="metric-label">Total Return</div>
                <div class="metric-value">{{ formatCurrency(stats?.performance.totalReturn || 0) }}</div>
              </div>
            </el-col>
          </el-row>
        </el-card>
      </el-col>
    </el-row>

    <!-- Charts -->
    <el-row :gutter="24" class="mt-lg">
      <el-col :xs="24" :lg="16">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>Fund Performance</span>
            </div>
          </template>
          <div ref="fundChartRef" style="height: 350px"></div>
        </el-card>
      </el-col>

      <el-col :xs="24" :lg="8">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>Investment Status</span>
            </div>
          </template>
          <div ref="statusChartRef" style="height: 350px"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- Industry Distribution -->
    <el-row :gutter="24" class="mt-lg">
      <el-col :span="24">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>Industry Distribution</span>
            </div>
          </template>
          <div ref="industryChartRef" style="height: 300px"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- Recent Activity -->
    <el-row :gutter="24" class="mt-lg">
      <el-col :span="24">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>Recent Activity</span>
            </div>
          </template>
          <el-timeline v-if="stats?.recentActivities?.length">
            <el-timeline-item
              v-for="(activity, index) in stats.recentActivities"
              :key="index"
              :timestamp="formatDate(activity.time)"
              placement="top"
            >
              {{ activity.title }}
            </el-timeline-item>
          </el-timeline>
          <el-empty v-else description="No recent activities" />
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick } from 'vue';
import { TrendCharts, Folder, Briefcase, User } from '@element-plus/icons-vue';
import * as echarts from 'echarts';
import type { ECharts } from 'echarts';
import { dashboardApi, type DashboardStats, type ChartData } from '@/api/dashboard.api';
import { ElMessage } from 'element-plus';

const loading = ref(false);
const stats = ref<DashboardStats | null>(null);
const chartData = ref<ChartData | null>(null);

const fundChartRef = ref<HTMLDivElement>();
const statusChartRef = ref<HTMLDivElement>();
const industryChartRef = ref<HTMLDivElement>();

let fundChart: ECharts | null = null;
let statusChart: ECharts | null = null;
let industryChart: ECharts | null = null;

// 格式化货币
const formatCurrency = (value: number) => {
  if (value >= 1e9) {
    return `$${(value / 1e9).toFixed(2)}B`;
  } else if (value >= 1e6) {
    return `$${(value / 1e6).toFixed(2)}M`;
  } else if (value >= 1e3) {
    return `$${(value / 1e3).toFixed(2)}K`;
  }
  return `$${value.toFixed(2)}`;
};

// 格式化日期
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) {
    return 'Today ' + date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  } else if (days === 1) {
    return 'Yesterday';
  } else if (days < 7) {
    return `${days} days ago`;
  } else {
    return date.toLocaleDateString();
  }
};

// 初始化基金绩效图表
const initFundChart = () => {
  if (!fundChartRef.value || !chartData.value) return;

  fundChart = echarts.init(fundChartRef.value);

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow',
      },
    },
    legend: {
      data: ['NAV', 'TVPI'],
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: chartData.value.fundTrend.map((item) => item.fundName),
      axisLabel: {
        rotate: 45,
        interval: 0,
      },
    },
    yAxis: [
      {
        type: 'value',
        name: 'NAV',
        position: 'left',
        axisLabel: {
          formatter: (value: number) => formatCurrency(value),
        },
      },
      {
        type: 'value',
        name: 'TVPI',
        position: 'right',
        axisLabel: {
          formatter: '{value}x',
        },
      },
    ],
    series: [
      {
        name: 'NAV',
        type: 'bar',
        data: chartData.value.fundTrend.map((item) => item.nav),
        itemStyle: {
          color: '#3b82f6',
        },
      },
      {
        name: 'TVPI',
        type: 'line',
        yAxisIndex: 1,
        data: chartData.value.fundTrend.map((item) => item.tvpi.toFixed(2)),
        itemStyle: {
          color: '#10b981',
        },
      },
    ],
  };

  fundChart.setOption(option);
};

// 初始化投资状态图表
const initStatusChart = () => {
  if (!statusChartRef.value || !stats.value) return;

  statusChart = echarts.init(statusChartRef.value);

  const statusMap: Record<string, string> = {
    active: 'Active',
    pipeline: 'Pipeline',
    exited: 'Exited',
    writtenOff: 'Written Off',
  };

  const data = [
    { value: stats.value.investments.active, name: 'Active' },
    { value: stats.value.investments.pipeline, name: 'Pipeline' },
    { value: stats.value.investments.exited, name: 'Exited' },
    { value: stats.value.investments.writtenOff, name: 'Written Off' },
  ].filter((item) => item.value > 0);

  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)',
    },
    legend: {
      orient: 'vertical',
      left: 'left',
    },
    series: [
      {
        type: 'pie',
        radius: '60%',
        data,
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)',
          },
        },
        label: {
          formatter: '{b}\n{d}%',
        },
      },
    ],
  };

  statusChart.setOption(option);
};

// 初始化行业分布图表
const initIndustryChart = () => {
  if (!industryChartRef.value || !chartData.value) return;

  industryChart = echarts.init(industryChartRef.value);

  const data = chartData.value.industryDistribution
    .map((item) => ({
      name: item.name || 'Unknown',
      value: parseInt(item.value as any),
    }))
    .filter((item) => item.value > 0);

  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)',
    },
    series: [
      {
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2,
        },
        label: {
          show: true,
          formatter: '{b}: {c}',
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 16,
            fontWeight: 'bold',
          },
        },
        data,
      },
    ],
  };

  industryChart.setOption(option);
};

// 加载数据
const loadData = async () => {
  loading.value = true;
  try {
    const [statsData, chartsData] = await Promise.all([
      dashboardApi.getStats(),
      dashboardApi.getChartData(),
    ]);

    stats.value = statsData;
    chartData.value = chartsData;

    // 等待 DOM 更新后初始化图表
    await nextTick();
    initFundChart();
    initStatusChart();
    initIndustryChart();
  } catch (error: any) {
    ElMessage.error(error.message || 'Failed to load dashboard data');
  } finally {
    loading.value = false;
  }
};

// 处理窗口大小变化
const handleResize = () => {
  fundChart?.resize();
  statusChart?.resize();
  industryChart?.resize();
};

onMounted(() => {
  loadData();
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  fundChart?.dispose();
  statusChart?.dispose();
  industryChart?.dispose();
  window.removeEventListener('resize', handleResize);
});
</script>

<style scoped lang="scss">
.dashboard {
  .stats-row {
    margin-bottom: 24px;
  }

  .stat-card {
    .stat-content {
      display: flex;
      align-items: center;
      gap: 16px;

      .stat-icon {
        width: 60px;
        height: 60px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .stat-info {
        flex: 1;

        .stat-value {
          font-size: 28px;
          font-weight: 700;
          color: #111827;
        }

        .stat-label {
          font-size: 14px;
          color: #6b7280;
          margin-top: 4px;
        }

        .stat-detail {
          font-size: 12px;
          color: #9ca3af;
          margin-top: 2px;
        }

        .stat-change {
          font-size: 12px;
          margin-top: 4px;

          &.positive {
            color: #10b981;
          }

          &.negative {
            color: #ef4444;
          }
        }
      }
    }
  }

  .metric-item {
    text-align: center;
    padding: 20px 0;

    .metric-label {
      font-size: 14px;
      color: #6b7280;
      margin-bottom: 8px;
    }

    .metric-value {
      font-size: 24px;
      font-weight: 700;
      color: #111827;
    }
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: 600;
  }

  .mt-lg {
    margin-top: 24px;
  }
}
</style>
