<template>
  <div class="reports">
    <div class="page-header">
      <h1>Reports & Analytics</h1>
    </div>

    <!-- Report Categories -->
    <el-row :gutter="24" class="report-categories">
      <el-col :xs="24" :sm="12" :md="8" v-for="category in reportCategories" :key="category.id">
        <el-card class="category-card" shadow="hover" @click="handleCategoryClick(category.id)">
          <div class="category-content">
            <div class="category-icon" :style="{ background: category.color }">
              <el-icon :size="32" :color="category.iconColor">
                <component :is="category.icon" />
              </el-icon>
            </div>
            <div class="category-info">
              <h3>{{ category.title }}</h3>
              <p>{{ category.description }}</p>
              <div class="category-count">{{ category.count }} reports</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- Quick Reports -->
    <el-card class="reports-section">
      <template #header>
        <div class="section-header">
          <span>Quick Reports</span>
          <el-button type="primary" size="small" @click="handleGenerateReport">
            <el-icon><DocumentAdd /></el-icon>
            Generate Report
          </el-button>
        </div>
      </template>

      <el-table :data="quickReports" style="width: 100%">
        <el-table-column prop="name" label="Report Name" min-width="200" />
        <el-table-column prop="category" label="Category" width="150">
          <template #default="{ row }">
            <el-tag :type="getCategoryTagType(row.category)">{{ row.category }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="Description" min-width="250" />
        <el-table-column label="Actions" width="200" align="center">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleView(row)">
              <el-icon><View /></el-icon>
              View
            </el-button>
            <el-button size="small" @click="handleDownload(row)">
              <el-icon><Download /></el-icon>
              Export
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- Performance Metrics -->
    <el-row :gutter="24" class="mt-lg">
      <el-col :xs="24" :lg="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>Fund Performance Comparison</span>
            </div>
          </template>
          <div ref="performanceChartRef" style="height: 350px"></div>
        </el-card>
      </el-col>

      <el-col :xs="24" :lg="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>Investment Distribution</span>
            </div>
          </template>
          <div ref="distributionChartRef" style="height: 350px"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- Report Generation Dialog -->
    <el-dialog v-model="reportDialogVisible" title="Generate Report" width="600px">
      <el-form :model="reportForm" label-width="120px">
        <el-form-item label="Report Type">
          <el-select v-model="reportForm.type" placeholder="Select report type">
            <el-option label="Performance Report" value="performance" />
            <el-option label="Portfolio Summary" value="portfolio" />
            <el-option label="Cash Flow Report" value="cashflow" />
            <el-option label="Investor Report" value="investor" />
          </el-select>
        </el-form-item>
        <el-form-item label="Date Range">
          <el-date-picker
            v-model="reportForm.dateRange"
            type="daterange"
            range-separator="To"
            start-placeholder="Start date"
            end-placeholder="End date"
          />
        </el-form-item>
        <el-form-item label="Format">
          <el-radio-group v-model="reportForm.format">
            <el-radio label="PDF">PDF</el-radio>
            <el-radio label="Excel">Excel</el-radio>
            <el-radio label="CSV">CSV</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="reportDialogVisible = false">Cancel</el-button>
        <el-button type="primary" @click="generateReport">Generate</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import {
  Document,
  TrendCharts,
  Coin,
  User,
  DocumentAdd,
  View,
  Download,
} from '@element-plus/icons-vue';
import * as echarts from 'echarts';
import type { ECharts } from 'echarts';
import { ElMessage } from 'element-plus';

const reportCategories = ref([
  {
    id: 'performance',
    title: 'Performance Reports',
    description: 'Fund and investment performance metrics',
    icon: TrendCharts,
    color: '#ecfdf5',
    iconColor: '#10b981',
    count: 12,
  },
  {
    id: 'portfolio',
    title: 'Portfolio Reports',
    description: 'Portfolio composition and analytics',
    icon: Document,
    color: '#eff6ff',
    iconColor: '#3b82f6',
    count: 8,
  },
  {
    id: 'cashflow',
    title: 'Cash Flow Reports',
    description: 'Capital calls and distributions',
    icon: Coin,
    color: '#fef3c7',
    iconColor: '#f59e0b',
    count: 15,
  },
  {
    id: 'investor',
    title: 'Investor Reports',
    description: 'Investor statements and updates',
    icon: User,
    color: '#f3e8ff',
    iconColor: '#8b5cf6',
    count: 6,
  },
]);

const quickReports = ref([
  {
    id: 1,
    name: 'Q4 2024 Performance Summary',
    category: 'Performance',
    description: 'Quarterly performance metrics for all funds',
  },
  {
    id: 2,
    name: 'Portfolio Valuation Report',
    category: 'Portfolio',
    description: 'Current valuations and fair value assessments',
  },
  {
    id: 3,
    name: 'YTD Cash Flow Statement',
    category: 'Cash Flow',
    description: 'Year-to-date capital movements and distributions',
  },
  {
    id: 4,
    name: 'Investor Statement - Q4',
    category: 'Investor',
    description: 'Quarterly investor statements and communications',
  },
]);

const reportDialogVisible = ref(false);
const reportForm = ref({
  type: '',
  dateRange: [],
  format: 'PDF',
});

const performanceChartRef = ref<HTMLDivElement>();
const distributionChartRef = ref<HTMLDivElement>();
let performanceChart: ECharts | null = null;
let distributionChart: ECharts | null = null;

const getCategoryTagType = (category: string) => {
  const typeMap: Record<string, any> = {
    Performance: 'success',
    Portfolio: 'primary',
    'Cash Flow': 'warning',
    Investor: 'info',
  };
  return typeMap[category] || 'info';
};

const handleCategoryClick = (categoryId: string) => {
  ElMessage.info(`Viewing ${categoryId} reports`);
};

const handleGenerateReport = () => {
  reportDialogVisible.value = true;
};

const handleView = (report: any) => {
  ElMessage.success(`Viewing report: ${report.name}`);
};

const handleDownload = (report: any) => {
  ElMessage.success(`Downloading report: ${report.name}`);
};

const generateReport = () => {
  ElMessage.success('Report generation started');
  reportDialogVisible.value = false;
};

const initPerformanceChart = () => {
  if (!performanceChartRef.value) return;

  performanceChart = echarts.init(performanceChartRef.value);

  const option = {
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['TVPI', 'DPI', 'RVPI'],
    },
    xAxis: {
      type: 'category',
      data: ['Fund I', 'Fund II', 'Fund III'],
    },
    yAxis: {
      type: 'value',
      name: 'Multiple',
    },
    series: [
      {
        name: 'TVPI',
        type: 'bar',
        data: [1.8, 2.2, 1.5],
        itemStyle: { color: '#3b82f6' },
      },
      {
        name: 'DPI',
        type: 'bar',
        data: [0.8, 1.2, 0.5],
        itemStyle: { color: '#10b981' },
      },
      {
        name: 'RVPI',
        type: 'bar',
        data: [1.0, 1.0, 1.0],
        itemStyle: { color: '#f59e0b' },
      },
    ],
  };

  performanceChart.setOption(option);
};

const initDistributionChart = () => {
  if (!distributionChartRef.value) return;

  distributionChart = echarts.init(distributionChartRef.value);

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
        data: [
          { value: 4, name: 'Active' },
          { value: 1, name: 'Pipeline' },
          { value: 1, name: 'Exited' },
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)',
          },
        },
      },
    ],
  };

  distributionChart.setOption(option);
};

const handleResize = () => {
  performanceChart?.resize();
  distributionChart?.resize();
};

onMounted(() => {
  initPerformanceChart();
  initDistributionChart();
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  performanceChart?.dispose();
  distributionChart?.dispose();
  window.removeEventListener('resize', handleResize);
});
</script>

<style scoped lang="scss">
.reports {
  .page-header {
    margin-bottom: 24px;

    h1 {
      margin: 0;
      font-size: 24px;
      font-weight: 600;
      color: #1f2937;
    }
  }

  .report-categories {
    margin-bottom: 24px;

    .category-card {
      cursor: pointer;
      transition: all 0.3s;

      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
      }

      .category-content {
        display: flex;
        gap: 16px;

        .category-icon {
          width: 64px;
          height: 64px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .category-info {
          flex: 1;

          h3 {
            margin: 0 0 8px 0;
            font-size: 18px;
            font-weight: 600;
            color: #1f2937;
          }

          p {
            margin: 0 0 8px 0;
            font-size: 14px;
            color: #6b7280;
          }

          .category-count {
            font-size: 12px;
            color: #9ca3af;
          }
        }
      }
    }
  }

  .reports-section {
    margin-bottom: 24px;

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: 600;
    }
  }

  .card-header {
    font-weight: 600;
  }

  .mt-lg {
    margin-top: 24px;
  }
}
</style>
