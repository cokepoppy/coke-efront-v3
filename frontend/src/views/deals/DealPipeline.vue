<template>
  <div class="deal-pipeline">
    <div class="page-header">
      <h1>Deal Pipeline</h1>
      <el-button type="primary" @click="handleCreate">
        <el-icon><Plus /></el-icon>
        New Deal
      </el-button>
    </div>

    <!-- Pipeline Statistics -->
    <el-row :gutter="24" class="stats-row">
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card pipeline">
          <div class="stat-content">
            <div class="stat-label">Pipeline</div>
            <div class="stat-value">{{ stats.pipeline }}</div>
            <div class="stat-amount">{{ formatCurrency(pipelineAmount) }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card committed">
          <div class="stat-content">
            <div class="stat-label">Committed</div>
            <div class="stat-value">{{ stats.committed }}</div>
            <div class="stat-amount">{{ formatCurrency(committedAmount) }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card active">
          <div class="stat-content">
            <div class="stat-label">Active</div>
            <div class="stat-value">{{ stats.active }}</div>
            <div class="stat-amount">{{ formatCurrency(activeAmount) }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card exited">
          <div class="stat-content">
            <div class="stat-label">Exited</div>
            <div class="stat-value">{{ stats.exited }}</div>
            <div class="stat-amount">{{ formatCurrency(exitedAmount) }}</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- Pipeline Board -->
    <el-card class="pipeline-board">
      <el-row :gutter="16">
        <el-col
          v-for="stage in stages"
          :key="stage.status"
          :xs="24"
          :sm="12"
          :md="6"
        >
          <div class="pipeline-column">
            <div class="column-header" :class="stage.status">
              <h3>{{ stage.title }}</h3>
              <el-badge :value="stage.count" class="badge" />
            </div>
            <div class="column-content">
              <div
                v-for="deal in stage.deals"
                :key="deal.id"
                class="deal-card"
                @click="handleViewDetail(deal.id)"
              >
                <div class="deal-header">
                  <h4>{{ deal.companyName }}</h4>
                  <el-tag size="small">{{ deal.industry }}</el-tag>
                </div>
                <div class="deal-body">
                  <div class="deal-info">
                    <span class="label">Investment:</span>
                    <span class="value">{{ formatCurrency(deal.cost || 0) }}</span>
                  </div>
                  <div class="deal-info">
                    <span class="label">Valuation:</span>
                    <span class="value">{{ formatCurrency(deal.fairValue || 0) }}</span>
                  </div>
                  <div class="deal-info">
                    <span class="label">Ownership:</span>
                    <span class="value">{{ deal.ownershipPercentage }}%</span>
                  </div>
                </div>
                <div class="deal-footer">
                  <span class="date">{{ formatDate(deal.investmentDate) }}</span>
                </div>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { Plus } from '@element-plus/icons-vue';
import investmentApi from '@/api/investment.api';
import type { Investment } from '@/api/investment.api';
import { ElMessage } from 'element-plus';

const router = useRouter();
const investments = ref<Investment[]>([]);
const loading = ref(false);

const stats = computed(() => ({
  pipeline: investments.value.filter((i) => i.status === 'pipeline').length,
  committed: investments.value.filter((i) => i.status === 'committed').length,
  active: investments.value.filter((i) => i.status === 'active').length,
  exited: investments.value.filter((i) => i.status === 'exited').length,
}));

const pipelineAmount = computed(() =>
  investments.value
    .filter((i) => i.status === 'pipeline')
    .reduce((sum, i) => sum + Number(i.cost || 0), 0)
);

const committedAmount = computed(() =>
  investments.value
    .filter((i) => i.status === 'committed')
    .reduce((sum, i) => sum + Number(i.cost || 0), 0)
);

const activeAmount = computed(() =>
  investments.value
    .filter((i) => i.status === 'active')
    .reduce((sum, i) => sum + Number(i.fairValue || 0), 0)
);

const exitedAmount = computed(() =>
  investments.value
    .filter((i) => i.status === 'exited')
    .reduce((sum, i) => sum + Number(i.realizedValue || 0), 0)
);

const stages = computed(() => [
  {
    status: 'pipeline',
    title: 'Pipeline',
    count: stats.value.pipeline,
    deals: investments.value.filter((i) => i.status === 'pipeline'),
  },
  {
    status: 'committed',
    title: 'Committed',
    count: stats.value.committed,
    deals: investments.value.filter((i) => i.status === 'committed'),
  },
  {
    status: 'active',
    title: 'Active',
    count: stats.value.active,
    deals: investments.value.filter((i) => i.status === 'active'),
  },
  {
    status: 'exited',
    title: 'Exited',
    count: stats.value.exited,
    deals: investments.value.filter((i) => i.status === 'exited'),
  },
]);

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

const formatDate = (dateString: string) => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleDateString();
};

const loadDeals = async () => {
  loading.value = true;
  try {
    const response = await investmentApi.getInvestments();
    investments.value = response.investments;
  } catch (error: any) {
    ElMessage.error(error.message || 'Failed to load deals');
  } finally {
    loading.value = false;
  }
};

const handleCreate = () => {
  router.push('/investments');
};

const handleViewDetail = (id: number) => {
  router.push(`/investments/${id}`);
};

onMounted(() => {
  loadDeals();
});
</script>

<style scoped lang="scss">
.deal-pipeline {
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;

    h1 {
      margin: 0;
      font-size: 24px;
      font-weight: 600;
      color: #1f2937;
    }
  }

  .stats-row {
    margin-bottom: 24px;
  }

  .stat-card {
    text-align: center;
    cursor: default;

    &.pipeline {
      border-top: 3px solid #3b82f6;
    }

    &.committed {
      border-top: 3px solid #f59e0b;
    }

    &.active {
      border-top: 3px solid #10b981;
    }

    &.exited {
      border-top: 3px solid #6b7280;
    }

    .stat-content {
      padding: 10px 0;

      .stat-label {
        font-size: 14px;
        color: #6b7280;
        margin-bottom: 8px;
      }

      .stat-value {
        font-size: 32px;
        font-weight: 700;
        color: #1f2937;
        margin-bottom: 4px;
      }

      .stat-amount {
        font-size: 14px;
        color: #9ca3af;
      }
    }
  }

  .pipeline-board {
    .pipeline-column {
      margin-bottom: 16px;

      .column-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12px 16px;
        background: #f9fafb;
        border-radius: 8px 8px 0 0;
        border-bottom: 2px solid #e5e7eb;

        &.pipeline {
          border-bottom-color: #3b82f6;
        }

        &.committed {
          border-bottom-color: #f59e0b;
        }

        &.active {
          border-bottom-color: #10b981;
        }

        &.exited {
          border-bottom-color: #6b7280;
        }

        h3 {
          margin: 0;
          font-size: 16px;
          font-weight: 600;
          color: #1f2937;
        }

        .badge {
          :deep(.el-badge__content) {
            background-color: #6b7280;
          }
        }
      }

      .column-content {
        min-height: 400px;
        max-height: 600px;
        overflow-y: auto;
        padding: 12px;
        background: #f9fafb;
        border-radius: 0 0 8px 8px;

        .deal-card {
          background: white;
          border-radius: 8px;
          padding: 16px;
          margin-bottom: 12px;
          cursor: pointer;
          transition: all 0.3s;
          border: 1px solid #e5e7eb;

          &:hover {
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            transform: translateY(-2px);
          }

          &:last-child {
            margin-bottom: 0;
          }

          .deal-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 12px;

            h4 {
              margin: 0;
              font-size: 16px;
              font-weight: 600;
              color: #1f2937;
              flex: 1;
              margin-right: 8px;
            }
          }

          .deal-body {
            .deal-info {
              display: flex;
              justify-content: space-between;
              margin-bottom: 8px;
              font-size: 14px;

              &:last-child {
                margin-bottom: 0;
              }

              .label {
                color: #6b7280;
              }

              .value {
                color: #1f2937;
                font-weight: 500;
              }
            }
          }

          .deal-footer {
            margin-top: 12px;
            padding-top: 12px;
            border-top: 1px solid #f3f4f6;

            .date {
              font-size: 12px;
              color: #9ca3af;
            }
          }
        }
      }
    }
  }
}
</style>
