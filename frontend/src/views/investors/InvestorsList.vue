<template>
  <div class="investors-list">
    <div class="page-header">
      <h2>投资者管理</h2>
      <el-button type="primary" @click="handleCreate">
        <el-icon><Plus /></el-icon>
        创建投资者
      </el-button>
    </div>

    <el-card class="filter-card">
      <el-form :inline="true" :model="filters">
        <el-form-item label="搜索">
          <el-input v-model="filters.search" placeholder="投资者代码或名称" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item label="类型">
          <el-select v-model="filters.investorType" placeholder="全部" clearable style="width: 150px">
            <el-option label="个人" value="Individual" />
            <el-option label="机构" value="Institution" />
            <el-option label="家族办公室" value="Family Office" />
            <el-option label="基金" value="Fund" />
            <el-option label="企业" value="Corporate" />
          </el-select>
        </el-form-item>
        <el-form-item label="KYC状态">
          <el-select v-model="filters.kycStatus" placeholder="全部" clearable style="width: 150px">
            <el-option label="待审核" value="pending" />
            <el-option label="已验证" value="verified" />
            <el-option label="已拒绝" value="rejected" />
            <el-option label="已过期" value="expired" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card">
      <el-table v-loading="loading" :data="investors" @row-click="handleRowClick">
        <el-table-column prop="investorCode" label="投资者代码" width="150" fixed />
        <el-table-column prop="investorName" label="投资者名称" width="200" />
        <el-table-column prop="investorType" label="类型" width="150">
          <template #default="{ row }">
            <el-tag :type="getTypeTag(row.investorType)">{{ getTypeLabel(row.investorType) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="country" label="国家" width="120" />
        <el-table-column prop="kycStatus" label="KYC状态" width="120">
          <template #default="{ row }">
            <el-tag :type="getKYCTag(row.kycStatus)">{{ getKYCLabel(row.kycStatus) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="accredited" label="合格投资者" width="120">
          <template #default="{ row }">
            <el-tag :type="row.accredited ? 'success' : ''">{{ row.accredited ? '是' : '否' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="contactPerson" label="联系人" width="120" />
        <el-table-column prop="email" label="邮箱" width="200" />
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

    <!-- 创建/编辑对话框 - 简化版 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
        <el-form-item label="投资者代码" prop="investorCode">
          <el-input v-model="form.investorCode" />
        </el-form-item>
        <el-form-item label="投资者名称" prop="investorName">
          <el-input v-model="form.investorName" />
        </el-form-item>
        <el-form-item label="类型" prop="investorType">
          <el-select v-model="form.investorType" style="width: 100%">
            <el-option label="个人" value="Individual" />
            <el-option label="机构" value="Institution" />
            <el-option label="家族办公室" value="Family Office" />
            <el-option label="基金" value="Fund" />
            <el-option label="企业" value="Corporate" />
          </el-select>
        </el-form-item>
        <el-form-item label="国家">
          <el-input v-model="form.country" />
        </el-form-item>
        <el-form-item label="联系人">
          <el-input v-model="form.contactPerson" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="form.email" />
        </el-form-item>
        <el-form-item label="电话">
          <el-input v-model="form.phone" />
        </el-form-item>
        <el-form-item label="合格投资者">
          <el-switch v-model="form.accredited" />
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
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus';
import { Plus } from '@element-plus/icons-vue';
import investorApi, { type Investor, type CreateInvestorRequest } from '@/api/investor.api';

const router = useRouter();
const loading = ref(false);
const investors = ref<Investor[]>([]);
const filters = reactive({ search: '', investorType: '', kycStatus: '' });
const pagination = reactive({ page: 1, pageSize: 20, total: 0 });
const dialogVisible = ref(false);
const dialogTitle = ref('创建投资者');
const formRef = ref<FormInstance>();
const editingId = ref<number>();

const form = reactive<CreateInvestorRequest>({
  investorCode: '',
  investorName: '',
  investorType: 'Institution',
  country: '',
  contactPerson: '',
  email: '',
  phone: '',
  accredited: false,
});

const rules: FormRules = {
  investorCode: [{ required: true, message: '请输入投资者代码', trigger: 'blur' }],
  investorName: [{ required: true, message: '请输入投资者名称', trigger: 'blur' }],
  investorType: [{ required: true, message: '请选择类型', trigger: 'change' }],
};

const loadInvestors = async () => {
  loading.value = true;
  try {
    const response = await investorApi.getInvestors({
      page: pagination.page,
      pageSize: pagination.pageSize,
      ...filters,
    });
    investors.value = response.investors;
    pagination.total = response.total;
  } catch (error: any) {
    ElMessage.error(error.message || '加载投资者列表失败');
  } finally {
    loading.value = false;
  }
};

const handleSearch = () => {
  pagination.page = 1;
  loadInvestors();
};

const handleReset = () => {
  Object.assign(filters, { search: '', investorType: '', kycStatus: '' });
  handleSearch();
};

const handlePageChange = (page: number) => {
  pagination.page = page;
  loadInvestors();
};

const handleSizeChange = (size: number) => {
  pagination.pageSize = size;
  pagination.page = 1;
  loadInvestors();
};

const handleCreate = () => {
  dialogTitle.value = '创建投资者';
  editingId.value = undefined;
  Object.assign(form, {
    investorCode: '',
    investorName: '',
    investorType: 'Institution',
    country: '',
    contactPerson: '',
    email: '',
    phone: '',
    accredited: false,
  });
  dialogVisible.value = true;
};

const handleEdit = (row: Investor) => {
  dialogTitle.value = '编辑投资者';
  editingId.value = row.id;
  Object.assign(form, {
    investorCode: row.investorCode,
    investorName: row.investorName,
    investorType: row.investorType,
    country: row.country,
    contactPerson: row.contactPerson,
    email: row.email,
    phone: row.phone,
    accredited: row.accredited,
  });
  dialogVisible.value = true;
};

const handleDelete = async (row: Investor) => {
  try {
    await ElMessageBox.confirm(`确定要删除投资者 "${row.investorName}" 吗？`, '确认删除', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    });
    await investorApi.deleteInvestor(row.id);
    ElMessage.success('删除成功');
    loadInvestors();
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
      await investorApi.updateInvestor(editingId.value, form);
      ElMessage.success('更新成功');
    } else {
      await investorApi.createInvestor(form);
      ElMessage.success('创建成功');
    }
    dialogVisible.value = false;
    loadInvestors();
  } catch (error: any) {
    if (error !== false) {
      ElMessage.error(error.message || '保存失败');
    }
  }
};

const handleRowClick = (row: Investor) => {
  router.push(`/investors/${row.id}`);
};

const getTypeTag = (type: string) => {
  const map: Record<string, any> = {
    Individual: 'primary',
    Institution: 'success',
    'Family Office': 'warning',
    Fund: 'info',
    Corporate: 'danger',
  };
  return map[type] || '';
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

onMounted(() => {
  loadInvestors();
});
</script>

<style scoped lang="scss">
.investors-list {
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

  .table-card {
    :deep(.el-table) {
      cursor: pointer;
      .el-table__row:hover {
        background-color: #f5f7fa;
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
