<template>
  <div class="investor-detail" v-loading="loading">
    <div v-if="investor" class="detail-container">
      <div class="page-header">
        <div class="header-left">
          <el-button @click="$router.push('/investors')" text>
            <el-icon><ArrowLeft /></el-icon>
            返回
          </el-button>
          <h2>{{ investor.investorName }}</h2>
          <el-tag :type="getKYCTag(investor.kycStatus)" size="large">
            {{ getKYCLabel(investor.kycStatus) }}
          </el-tag>
        </div>
      </div>

      <el-row :gutter="16">
        <el-col :span="16">
          <el-card>
            <template #header><span>基本信息</span></template>
            <el-descriptions :column="2" border>
              <el-descriptions-item label="投资者代码">{{ investor.investorCode }}</el-descriptions-item>
              <el-descriptions-item label="类型">{{ getTypeLabel(investor.investorType) }}</el-descriptions-item>
              <el-descriptions-item label="国家">{{ investor.country || '-' }}</el-descriptions-item>
              <el-descriptions-item label="税号">{{ investor.taxId || '-' }}</el-descriptions-item>
              <el-descriptions-item label="联系人">{{ investor.contactPerson || '-' }}</el-descriptions-item>
              <el-descriptions-item label="邮箱">{{ investor.email || '-' }}</el-descriptions-item>
              <el-descriptions-item label="电话">{{ investor.phone || '-' }}</el-descriptions-item>
              <el-descriptions-item label="地址">{{ investor.address || '-' }}</el-descriptions-item>
              <el-descriptions-item label="合格投资者">
                <el-tag :type="investor.accredited ? 'success' : ''">{{ investor.accredited ? '是' : '否' }}</el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="风险评级">
                <el-tag v-if="investor.riskRating">{{ investor.riskRating }}</el-tag>
                <span v-else>-</span>
              </el-descriptions-item>
            </el-descriptions>
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card>
            <template #header><span>合规信息</span></template>
            <div class="info-item">
              <div class="label">KYC状态</div>
              <div class="value">
                <el-tag :type="getKYCTag(investor.kycStatus)">{{ getKYCLabel(investor.kycStatus) }}</el-tag>
              </div>
            </div>
            <el-divider />
            <div class="info-item">
              <div class="label">KYC日期</div>
              <div class="value">{{ investor.kycDate ? formatDate(investor.kycDate) : '-' }}</div>
            </div>
            <el-divider />
            <div class="info-item">
              <div class="label">AML状态</div>
              <div class="value">
                <el-tag :type="getAMLTag(investor.amlStatus)">{{ getAMLLabel(investor.amlStatus) }}</el-tag>
              </div>
            </div>
            <el-divider />
            <div class="info-item">
              <div class="label">AML日期</div>
              <div class="value">{{ investor.amlDate ? formatDate(investor.amlDate) : '-' }}</div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';
import { ArrowLeft } from '@element-plus/icons-vue';
import investorApi, { type Investor } from '@/api/investor.api';

const route = useRoute();
const loading = ref(false);
const investor = ref<Investor>();

const loadInvestor = async () => {
  loading.value = true;
  try {
    const id = Number(route.params.id);
    investor.value = await investorApi.getInvestor(id);
  } catch (error: any) {
    ElMessage.error(error.message || '加载投资者详情失败');
  } finally {
    loading.value = false;
  }
};

const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('zh-CN');
};

const getTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    Individual: '个人',
    Institution: '机构',
    'Family Office': '家族办公室',
    Fund: '基金',
    Corporate: '企业',
  };
  return map[type] || type;
};

const getKYCTag = (status: string) => {
  const map: Record<string, any> = {
    pending: 'warning',
    verified: 'success',
    rejected: 'danger',
    expired: 'info',
  };
  return map[status] || '';
};

const getKYCLabel = (status: string) => {
  const map: Record<string, string> = {
    pending: '待审核',
    verified: '已验证',
    rejected: '已拒绝',
    expired: '已过期',
  };
  return map[status] || status;
};

const getAMLTag = (status: string) => {
  const map: Record<string, any> = {
    pending: 'warning',
    cleared: 'success',
    flagged: 'danger',
  };
  return map[status] || '';
};

const getAMLLabel = (status: string) => {
  const map: Record<string, string> = {
    pending: '待审核',
    cleared: '已通过',
    flagged: '已标记',
  };
  return map[status] || status;
};

onMounted(() => {
  loadInvestor();
});
</script>

<style scoped lang="scss">
.investor-detail {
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
      font-size: 16px;
      font-weight: 500;
    }
  }
}
</style>
