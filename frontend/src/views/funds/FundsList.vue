<template>
  <div class="funds-list">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>基金管理</h2>
      <el-button type="primary" @click="handleCreate">
        <el-icon><Plus /></el-icon>
        创建基金
      </el-button>
    </div>

    <!-- 筛选栏 -->
    <el-card class="filter-card">
      <el-form :inline="true" :model="filters" @submit.prevent="handleSearch">
        <el-form-item label="搜索">
          <el-input
            v-model="filters.search"
            placeholder="基金代码或名称"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="基金类型">
          <el-select v-model="filters.fundType" placeholder="全部" clearable style="width: 150px">
            <el-option label="PE" value="PE" />
            <el-option label="VC" value="VC" />
            <el-option label="Real Estate" value="Real Estate" />
            <el-option label="Infrastructure" value="Infrastructure" />
            <el-option label="FOF" value="FOF" />
            <el-option label="Debt" value="Debt" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="filters.status" placeholder="全部" clearable style="width: 150px">
            <el-option label="募资中" value="fundraising" />
            <el-option label="投资中" value="investing" />
            <el-option label="收获期" value="harvesting" />
            <el-option label="已清算" value="liquidated" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 统计卡片 -->
    <el-row :gutter="16" class="stat-cards">
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-label">总基金数</div>
            <div class="stat-value">{{ stats.total }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-label">总承诺资本</div>
            <div class="stat-value">{{ formatCurrency(stats.totalCommitted) }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-label">总实缴资本</div>
            <div class="stat-value">{{ formatCurrency(stats.totalCalled) }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-label">总NAV</div>
            <div class="stat-value">{{ formatCurrency(stats.totalNAV) }}</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 基金列表 -->
    <el-card class="table-card">
      <el-table
        v-loading="loading"
        :data="funds"
        style="width: 100%"
        @row-click="handleRowClick"
      >
        <el-table-column prop="fundCode" label="基金代码" width="120" fixed />
        <el-table-column prop="fundName" label="基金名称" width="200" />
        <el-table-column prop="fundType" label="类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getFundTypeTag(row.fundType)">{{ row.fundType }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row.status)">{{ getStatusLabel(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="targetSize" label="目标规模" width="130" align="right">
          <template #default="{ row }">
            {{ row.targetSize ? formatCurrency(row.targetSize) : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="committedCapital" label="承诺资本" width="130" align="right">
          <template #default="{ row }">
            {{ formatCurrency(row.committedCapital) }}
          </template>
        </el-table-column>
        <el-table-column prop="calledCapital" label="实缴资本" width="130" align="right">
          <template #default="{ row }">
            {{ formatCurrency(row.calledCapital) }}
          </template>
        </el-table-column>
        <el-table-column prop="nav" label="NAV" width="130" align="right">
          <template #default="{ row }">
            {{ formatCurrency(row.nav) }}
          </template>
        </el-table-column>
        <el-table-column prop="vintageYear" label="年份" width="80" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click.stop="handleEdit(row)">
              编辑
            </el-button>
            <el-button link type="danger" size="small" @click.stop="handleDelete(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <!-- 创建/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
      >
        <el-form-item label="基金代码" prop="fundCode">
          <el-input v-model="form.fundCode" placeholder="请输入基金代码" />
        </el-form-item>
        <el-form-item label="基金名称" prop="fundName">
          <el-input v-model="form.fundName" placeholder="请输入基金名称" />
        </el-form-item>
        <el-form-item label="基金类型" prop="fundType">
          <el-select v-model="form.fundType" placeholder="请选择基金类型" style="width: 100%">
            <el-option label="PE" value="PE" />
            <el-option label="VC" value="VC" />
            <el-option label="Real Estate" value="Real Estate" />
            <el-option label="Infrastructure" value="Infrastructure" />
            <el-option label="FOF" value="FOF" />
            <el-option label="Debt" value="Debt" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="form.status" placeholder="请选择状态" style="width: 100%">
            <el-option label="募资中" value="fundraising" />
            <el-option label="投资中" value="investing" />
            <el-option label="收获期" value="harvesting" />
            <el-option label="已清算" value="liquidated" />
          </el-select>
        </el-form-item>
        <el-form-item label="目标规模">
          <el-input-number v-model="form.targetSize" :min="0" :precision="2" style="width: 100%" />
        </el-form-item>
        <el-form-item label="币种">
          <el-input v-model="form.currency" placeholder="USD" />
        </el-form-item>
        <el-form-item label="成立日期">
          <el-date-picker
            v-model="form.inceptionDate"
            type="date"
            placeholder="请选择日期"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="年份">
          <el-input-number v-model="form.vintageYear" :min="2000" :max="2100" style="width: 100%" />
        </el-form-item>
        <el-form-item label="管理费率 (%)">
          <el-input-number v-model="form.managementFeeRate" :min="0" :max="100" :precision="2" style="width: 100%" />
        </el-form-item>
        <el-form-item label="Carry (%)">
          <el-input-number v-model="form.carryRate" :min="0" :max="100" :precision="2" style="width: 100%" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="请输入基金描述"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus';
import { Plus } from '@element-plus/icons-vue';
import fundApi, { type Fund, type CreateFundRequest } from '@/api/fund.api';

const router = useRouter();

// 数据
const loading = ref(false);
const funds = ref<Fund[]>([]);
const filters = reactive({
  search: '',
  fundType: '',
  status: '',
});

const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0,
});

// 统计数据
const stats = computed(() => {
  return {
    total: funds.value.length,
    totalCommitted: funds.value.reduce((sum, f) => sum + Number(f.committedCapital), 0),
    totalCalled: funds.value.reduce((sum, f) => sum + Number(f.calledCapital), 0),
    totalNAV: funds.value.reduce((sum, f) => sum + Number(f.nav), 0),
  };
});

// 对话框
const dialogVisible = ref(false);
const dialogTitle = ref('创建基金');
const formRef = ref<FormInstance>();
const editingId = ref<number>();

const form = reactive<CreateFundRequest>({
  fundCode: '',
  fundName: '',
  fundType: 'PE',
  status: 'fundraising',
  currency: 'USD',
  targetSize: undefined,
  inceptionDate: undefined,
  vintageYear: new Date().getFullYear(),
  managementFeeRate: undefined,
  carryRate: undefined,
  description: '',
});

const rules: FormRules = {
  fundCode: [
    { required: true, message: '请输入基金代码', trigger: 'blur' },
  ],
  fundName: [
    { required: true, message: '请输入基金名称', trigger: 'blur' },
  ],
  fundType: [
    { required: true, message: '请选择基金类型', trigger: 'change' },
  ],
  status: [
    { required: true, message: '请选择状态', trigger: 'change' },
  ],
};

// 方法
const loadFunds = async () => {
  loading.value = true;
  try {
    const response = await fundApi.getFunds({
      page: pagination.page,
      pageSize: pagination.pageSize,
      ...filters,
    });
    funds.value = response.funds;
    pagination.total = response.total;
  } catch (error: any) {
    ElMessage.error(error.message || '加载基金列表失败');
  } finally {
    loading.value = false;
  }
};

const handleSearch = () => {
  pagination.page = 1;
  loadFunds();
};

const handleReset = () => {
  filters.search = '';
  filters.fundType = '';
  filters.status = '';
  handleSearch();
};

const handlePageChange = (page: number) => {
  pagination.page = page;
  loadFunds();
};

const handleSizeChange = (size: number) => {
  pagination.pageSize = size;
  pagination.page = 1;
  loadFunds();
};

const handleCreate = () => {
  dialogTitle.value = '创建基金';
  editingId.value = undefined;
  resetForm();
  dialogVisible.value = true;
};

const handleEdit = (row: Fund) => {
  dialogTitle.value = '编辑基金';
  editingId.value = row.id;
  Object.assign(form, {
    fundCode: row.fundCode,
    fundName: row.fundName,
    fundType: row.fundType,
    status: row.status,
    currency: row.currency,
    targetSize: row.targetSize,
    inceptionDate: row.inceptionDate,
    vintageYear: row.vintageYear,
    managementFeeRate: row.managementFeeRate,
    carryRate: row.carryRate,
    description: row.description,
  });
  dialogVisible.value = true;
};

const handleDelete = async (row: Fund) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除基金 "${row.fundName}" 吗？`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );
    await fundApi.deleteFund(row.id);
    ElMessage.success('删除成功');
    loadFunds();
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '删除失败');
    }
  }
};

const handleSubmit = async () => {
  if (!formRef.value) return;

  try {
    await formRef.value.validate();

    if (editingId.value) {
      await fundApi.updateFund(editingId.value, form);
      ElMessage.success('更新成功');
    } else {
      await fundApi.createFund(form);
      ElMessage.success('创建成功');
    }

    dialogVisible.value = false;
    loadFunds();
  } catch (error: any) {
    if (error !== false) {
      ElMessage.error(error.message || '保存失败');
    }
  }
};

const handleDialogClose = () => {
  formRef.value?.resetFields();
};

const handleRowClick = (row: Fund) => {
  router.push(`/funds/${row.id}`);
};

const resetForm = () => {
  Object.assign(form, {
    fundCode: '',
    fundName: '',
    fundType: 'PE',
    status: 'fundraising',
    currency: 'USD',
    targetSize: undefined,
    inceptionDate: undefined,
    vintageYear: new Date().getFullYear(),
    managementFeeRate: undefined,
    carryRate: undefined,
    description: '',
  });
};

// 工具函数
const formatCurrency = (value: number): string => {
  if (!value && value !== 0) return '-';
  return `$${(value / 1000000).toFixed(2)}M`;
};

const getFundTypeTag = (type: string) => {
  const map: Record<string, any> = {
    PE: 'primary',
    VC: 'success',
    'Real Estate': 'warning',
    Infrastructure: 'info',
    FOF: 'danger',
    Debt: '',
  };
  return map[type] || '';
};

const getStatusTag = (status: string) => {
  const map: Record<string, any> = {
    fundraising: 'warning',
    investing: 'primary',
    harvesting: 'success',
    liquidated: 'info',
  };
  return map[status] || '';
};

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    fundraising: '募资中',
    investing: '投资中',
    harvesting: '收获期',
    liquidated: '已清算',
  };
  return map[status] || status;
};

onMounted(() => {
  loadFunds();
});
</script>

<style scoped lang="scss">
.funds-list {
  padding: 20px;

  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    h2 {
      margin: 0;
      font-size: 24px;
      font-weight: 500;
    }
  }

  .filter-card {
    margin-bottom: 16px;

    :deep(.el-card__body) {
      padding: 16px;
    }

    .el-form {
      margin-bottom: 0;
    }
  }

  .stat-cards {
    margin-bottom: 16px;

    .stat-item {
      text-align: center;

      .stat-label {
        font-size: 14px;
        color: #909399;
        margin-bottom: 8px;
      }

      .stat-value {
        font-size: 24px;
        font-weight: 600;
        color: #303133;
      }
    }
  }

  .table-card {
    :deep(.el-table) {
      cursor: pointer;

      .el-table__row {
        &:hover {
          background-color: #f5f7fa;
        }
      }
    }

    .pagination {
      margin-top: 16px;
      display: flex;
      justify-content: flex-end;
    }
  }
}
</style>
