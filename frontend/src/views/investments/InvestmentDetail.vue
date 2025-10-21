<template>
  <div class="investment-detail" v-loading="loading">
    <div v-if="investment" class="detail-container">
      <div class="page-header">
        <div class="header-left">
          <el-button @click="$router.push('/investments')" text>
            <el-icon><ArrowLeft /></el-icon>
            返回
          </el-button>
          <h2>{{ investment.companyName }}</h2>
          <el-tag :type="getStatusTag(investment.status)" size="large">
            {{ getStatusLabel(investment.status) }}
          </el-tag>
        </div>
      </div>

      <el-row :gutter="16">
        <el-col :span="16">
          <el-card>
            <template #header><span>基本信息</span></template>
            <el-descriptions :column="2" border>
              <el-descriptions-item label="投资代码">{{ investment.investmentCode }}</el-descriptions-item>
              <el-descriptions-item label="所属基金">{{ investment.fund?.fundName || '-' }}</el-descriptions-item>
              <el-descriptions-item label="行业">{{ investment.industry }}</el-descriptions-item>
              <el-descriptions-item label="国家">{{ investment.country || '-' }}</el-descriptions-item>
              <el-descriptions-item label="投资日期">
                {{ investment.investmentDate ? formatDate(investment.investmentDate) : '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="退出日期">
                {{ investment.exitDate ? formatDate(investment.exitDate) : '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="持股比例">
                {{ investment.ownershipPercentage ? `${investment.ownershipPercentage}%` : '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="轮次">{{ investment.roundType || '-' }}</el-descriptions-item>
            </el-descriptions>
          </el-card>

          <el-card v-if="investment.description" style="margin-top: 16px">
            <template #header><span>投资描述</span></template>
            <p>{{ investment.description }}</p>
          </el-card>
        </el-col>

        <el-col :span="8">
          <el-card>
            <template #header><span>财务指标</span></template>
            <div class="info-item">
              <div class="label">投资成本</div>
              <div class="value">{{ formatCurrency(investment.cost) }}</div>
            </div>
            <el-divider />
            <div class="info-item">
              <div class="label">公允价值</div>
              <div class="value">{{ formatCurrency(investment.fairValue) }}</div>
            </div>
            <el-divider />
            <div class="info-item">
              <div class="label">已实现价值</div>
              <div class="value">{{ formatCurrency(investment.realizedValue) }}</div>
            </div>
            <el-divider />
            <div class="info-item">
              <div class="label">未实现收益</div>
              <div class="value" :class="unrealizedReturnClass">
                {{ formatCurrency(unrealizedReturn) }}
              </div>
            </div>
            <el-divider />
            <div class="info-item">
              <div class="label">回报倍数</div>
              <div class="value">{{ returnMultiple }}x</div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';
import { ArrowLeft } from '@element-plus/icons-vue';
import investmentApi, { type Investment } from '@/api/investment.api';

const route = useRoute();
const loading = ref(false);
const investment = ref<Investment>();

const unrealizedReturn = computed(() => {
  if (!investment.value) return 0;
  return Number(investment.value.fairValue) - Number(investment.value.cost);
});

const unrealizedReturnClass = computed(() => {
  return unrealizedReturn.value >= 0 ? 'positive' : 'negative';
});

const returnMultiple = computed(() => {
  if (!investment.value || Number(investment.value.cost) === 0) return '0.00';
  return (Number(investment.value.fairValue) / Number(investment.value.cost)).toFixed(2);
});

const loadInvestment = async () => {
  loading.value = true;
  try {
    const id = Number(route.params.id);
    investment.value = await investmentApi.getInvestment(id);
  } catch (error: any) {
    ElMessage.error(error.message || '加载投资详情失败');
  } finally {
    loading.value = false;
  }
};

const formatCurrency = (value: number): string => {
  if (!value && value !== 0) return '-';
  return `$${(value / 1000000).toFixed(2)}M`;
};

const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('zh-CN');
};

const getStatusTag = (status: string) => {
  const map: Record<string, any> = {
    pipeline: 'info',
    committed: 'warning',
    active: 'primary',
    exited: 'success',
    written_off: 'danger',
  };
  return map[status] || '';
};

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    pipeline: 'Pipeline',
    committed: '已承诺',
    active: '活跃',
    exited: '已退出',
    written_off: '已注销',
  };
  return map[status] || status;
};

onMounted(() => {
  loadInvestment();
});
</script>

<style scoped lang="scss">
.investment-detail {
  padding: 20px;

  .page-header {
    margin-bottom: 20px;

    .header-left {
      display: flex;
      align-items: center;
      gap: 12px;

      h2 {
        margin: 0;
        font-size: 24px;
        font-weight: 500;
      }
    }
  }

  .info-item {
    padding: 8px 0;

    .label {
      font-size: 14px;
      color: #909399;
      margin-bottom: 8px;
    }

    .value {
      font-size: 20px;
      font-weight: 600;

      &.positive {
        color: #67c23a;
      }

      &.negative {
        color: #f56c6c;
      }
    }
  }
}
</style>
