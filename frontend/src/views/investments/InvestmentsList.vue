<template>
  <div class="investments-list">
    <div class="page-header">
      <h2>投资组合</h2>
      <el-button type="primary" @click="handleCreate">
        <el-icon><Plus /></el-icon>
        新增投资
      </el-button>
    </div>

    <el-card class="filter-card">
      <el-form :inline="true" :model="filters">
        <el-form-item label="搜索">
          <el-input v-model="filters.search" placeholder="投资代码或公司名称" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="filters.status" placeholder="全部" clearable style="width: 150px">
            <el-option label="Pipeline" value="pipeline" />
            <el-option label="已承诺" value="committed" />
            <el-option label="活跃" value="active" />
            <el-option label="已退出" value="exited" />
            <el-option label="已注销" value="written_off" />
          </el-select>
        </el-form-item>
        <el-form-item label="行业">
          <el-select v-model="filters.industry" placeholder="全部" clearable style="width: 150px">
            <el-option label="科技" value="Technology" />
            <el-option label="医疗" value="Healthcare" />
            <el-option label="金融" value="Financial Services" />
            <el-option label="消费" value="Consumer" />
            <el-option label="工业" value="Industrial" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-row :gutter="16" class="stat-cards">
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-label">总投资数</div>
            <div class="stat-value">{{ stats.total }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-label">总成本</div>
            <div class="stat-value">{{ formatCurrency(stats.totalCost) }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-label">总公允价值</div>
            <div class="stat-value">{{ formatCurrency(stats.totalFairValue) }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-label">总回报</div>
            <div class="stat-value">{{ formatCurrency(stats.totalReturn) }}</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="table-card">
      <el-table v-loading="loading" :data="investments" @row-click="handleRowClick">
        <el-table-column prop="investmentCode" label="投资代码" width="120" fixed />
        <el-table-column prop="companyName" label="公司名称" width="200" />
        <el-table-column prop="fund.fundName" label="所属基金" width="150" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row.status)">{{ getStatusLabel(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="industry" label="行业" width="120" />
        <el-table-column prop="investmentDate" label="投资日期" width="120">
          <template #default="{ row }">
            {{ row.investmentDate ? formatDate(row.investmentDate) : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="cost" label="成本" width="130" align="right">
          <template #default="{ row }">
            {{ formatCurrency(row.cost) }}
          </template>
        </el-table-column>
        <el-table-column prop="fairValue" label="公允价值" width="130" align="right">
          <template #default="{ row }">
            {{ formatCurrency(row.fairValue) }}
          </template>
        </el-table-column>
        <el-table-column label="回报" width="100" align="right">
          <template #default="{ row }">
            <span :class="getReturnClass(row)">
              {{ formatReturn(row) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click.stop="handleEdit(row)">编辑</el-button>
            <el-button link type="danger" size="small" @click.stop="handleDelete(row)">删除</el-button>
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

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
        <el-form-item label="投资代码" prop="investmentCode">
          <el-input v-model="form.investmentCode" />
        </el-form-item>
        <el-form-item label="公司名称" prop="companyName">
          <el-input v-model="form.companyName" />
        </el-form-item>
        <el-form-item label="行业" prop="industry">
          <el-select v-model="form.industry" style="width: 100%">
            <el-option label="科技" value="Technology" />
            <el-option label="医疗" value="Healthcare" />
            <el-option label="金融服务" value="Financial Services" />
            <el-option label="消费" value="Consumer" />
            <el-option label="工业" value="Industrial" />
            <el-option label="能源" value="Energy" />
            <el-option label="房地产" value="Real Estate" />
            <el-option label="其他" value="Other" />
          </el-select>
        </el-form-item>
        <el-form-item label="成本">
          <el-input-number v-model="form.cost" :min="0" :precision="2" style="width: 100%" />
        </el-form-item>
        <el-form-item label="公允价值">
          <el-input-number v-model="form.fairValue" :min="0" :precision="2" style="width: 100%" />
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
import investmentApi, { type Investment, type CreateInvestmentRequest } from '@/api/investment.api';

const router = useRouter();
const loading = ref(false);
const investments = ref<Investment[]>([]);
const filters = reactive({ search: '', status: '', industry: '' });
const pagination = reactive({ page: 1, pageSize: 20, total: 0 });
const dialogVisible = ref(false);
const dialogTitle = ref('新增投资');
const formRef = ref<FormInstance>();
const editingId = ref<number>();

const form = reactive<CreateInvestmentRequest>({
  investmentCode: '',
  companyName: '',
  fundId: 1,
  industry: 'Technology',
  cost: 0,
  fairValue: 0,
});

const rules: FormRules = {
  investmentCode: [{ required: true, message: '请输入投资代码', trigger: 'blur' }],
  companyName: [{ required: true, message: '请输入公司名称', trigger: 'blur' }],
  industry: [{ required: true, message: '请选择行业', trigger: 'change' }],
};

const stats = computed(() => ({
  total: investments.value.length,
  totalCost: investments.value.reduce((sum, inv) => sum + Number(inv.cost), 0),
  totalFairValue: investments.value.reduce((sum, inv) => sum + Number(inv.fairValue), 0),
  totalReturn: investments.value.reduce((sum, inv) => sum + (Number(inv.fairValue) - Number(inv.cost)), 0),
}));

const loadInvestments = async () => {
  loading.value = true;
  try {
    const response = await investmentApi.getInvestments({
      page: pagination.page,
      pageSize: pagination.pageSize,
      ...filters,
    });
    investments.value = response.investments;
    pagination.total = response.total;
  } catch (error: any) {
    ElMessage.error(error.message || '加载投资列表失败');
  } finally {
    loading.value = false;
  }
};

const handleSearch = () => {
  pagination.page = 1;
  loadInvestments();
};

const handleReset = () => {
  Object.assign(filters, { search: '', status: '', industry: '' });
  handleSearch();
};

const handlePageChange = (page: number) => {
  pagination.page = page;
  loadInvestments();
};

const handleSizeChange = (size: number) => {
  pagination.pageSize = size;
  pagination.page = 1;
  loadInvestments();
};

const handleCreate = () => {
  dialogTitle.value = '新增投资';
  editingId.value = undefined;
  Object.assign(form, {
    investmentCode: '',
    companyName: '',
    fundId: 1,
    industry: 'Technology',
    cost: 0,
    fairValue: 0,
  });
  dialogVisible.value = true;
};

const handleEdit = (row: Investment) => {
  dialogTitle.value = '编辑投资';
  editingId.value = row.id;
  Object.assign(form, {
    investmentCode: row.investmentCode,
    companyName: row.companyName,
    fundId: row.fundId,
    industry: row.industry,
    cost: row.cost,
    fairValue: row.fairValue,
  });
  dialogVisible.value = true;
};

const handleDelete = async (row: Investment) => {
  try {
    await ElMessageBox.confirm(`确定要删除投资 "${row.companyName}" 吗？`, '确认删除', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    });
    await investmentApi.deleteInvestment(row.id);
    ElMessage.success('删除成功');
    loadInvestments();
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
      await investmentApi.updateInvestment(editingId.value, form);
      ElMessage.success('更新成功');
    } else {
      await investmentApi.createInvestment(form);
      ElMessage.success('创建成功');
    }
    dialogVisible.value = false;
    loadInvestments();
  } catch (error: any) {
    if (error !== false) {
      ElMessage.error(error.message || '保存失败');
    }
  }
};

const handleRowClick = (row: Investment) => {
  router.push(`/investments/${row.id}`);
};

const formatCurrency = (value: number): string => {
  if (!value && value !== 0) return '-';
  return `$${(value / 1000000).toFixed(2)}M`;
};

const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('zh-CN');
};

const formatReturn = (row: Investment): string => {
  const returnValue = Number(row.fairValue) - Number(row.cost);
  const returnPct = Number(row.cost) > 0 ? (returnValue / Number(row.cost)) * 100 : 0;
  return `${returnPct >= 0 ? '+' : ''}${returnPct.toFixed(1)}%`;
};

const getReturnClass = (row: Investment): string => {
  const returnValue = Number(row.fairValue) - Number(row.cost);
  return returnValue >= 0 ? 'positive' : 'negative';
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
  loadInvestments();
});
</script>

<style scoped lang="scss">
.investments-list {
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
      .el-table__row:hover {
        background-color: #f5f7fa;
      }
    }

    .positive {
      color: #67c23a;
      font-weight: 600;
    }

    .negative {
      color: #f56c6c;
      font-weight: 600;
    }

    .pagination {
      margin-top: 16px;
      display: flex;
      justify-content: flex-end;
    }
  }
}
</style>
