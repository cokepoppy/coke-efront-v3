<template>
  <div class="documents">
    <div class="page-header">
      <h1>Document Management</h1>
      <el-button type="primary" @click="handleUpload">
        <el-icon><Upload /></el-icon>
        Upload Document
      </el-button>
    </div>

    <!-- Filter Section -->
    <el-card class="filter-section">
      <el-row :gutter="16">
        <el-col :xs="24" :sm="12" :md="6">
          <el-input
            v-model="filters.search"
            placeholder="Search documents..."
            clearable
            @input="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <el-select v-model="filters.category" placeholder="Category" clearable @change="handleFilter">
            <el-option label="All Categories" value="" />
            <el-option label="Legal" value="legal" />
            <el-option label="Financial" value="financial" />
            <el-option label="Investment" value="investment" />
            <el-option label="Compliance" value="compliance" />
            <el-option label="Other" value="other" />
          </el-select>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <el-select v-model="filters.type" placeholder="Document Type" clearable @change="handleFilter">
            <el-option label="All Types" value="" />
            <el-option label="PDF" value="pdf" />
            <el-option label="Word" value="word" />
            <el-option label="Excel" value="excel" />
            <el-option label="PowerPoint" value="ppt" />
          </el-select>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <el-select v-model="viewMode" placeholder="View Mode">
            <el-option label="Grid View" value="grid">
              <el-icon><Grid /></el-icon>
              Grid
            </el-option>
            <el-option label="List View" value="list">
              <el-icon><List /></el-icon>
              List
            </el-option>
          </el-select>
        </el-col>
      </el-row>
    </el-card>

    <!-- Documents Grid/List -->
    <el-card v-if="viewMode === 'grid'" class="documents-grid">
      <el-row :gutter="16">
        <el-col
          v-for="doc in filteredDocuments"
          :key="doc.id"
          :xs="24"
          :sm="12"
          :md="8"
          :lg="6"
        >
          <div class="document-card" @click="handleView(doc)">
            <div class="doc-icon" :class="doc.type">
              <el-icon :size="48">
                <component :is="getDocIcon(doc.type)" />
              </el-icon>
            </div>
            <div class="doc-info">
              <h4 class="doc-name" :title="doc.name">{{ doc.name }}</h4>
              <div class="doc-meta">
                <el-tag :type="getCategoryTagType(doc.category)" size="small">
                  {{ doc.category }}
                </el-tag>
                <span class="doc-size">{{ formatFileSize(doc.size) }}</span>
              </div>
              <div class="doc-date">{{ formatDate(doc.uploadedAt) }}</div>
            </div>
            <div class="doc-actions" @click.stop>
              <el-dropdown trigger="click">
                <el-button type="text" :icon="MoreFilled" />
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item @click="handleView(doc)">
                      <el-icon><View /></el-icon>
                      View
                    </el-dropdown-item>
                    <el-dropdown-item @click="handleDownload(doc)">
                      <el-icon><Download /></el-icon>
                      Download
                    </el-dropdown-item>
                    <el-dropdown-item @click="handleShare(doc)">
                      <el-icon><Share /></el-icon>
                      Share
                    </el-dropdown-item>
                    <el-dropdown-item divided @click="handleDelete(doc)">
                      <el-icon><Delete /></el-icon>
                      Delete
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </div>
        </el-col>
      </el-row>
      <el-empty v-if="filteredDocuments.length === 0" description="No documents found" />
    </el-card>

    <el-card v-else class="documents-list">
      <el-table :data="filteredDocuments" style="width: 100%">
        <el-table-column prop="name" label="Name" min-width="200">
          <template #default="{ row }">
            <div class="doc-name-cell">
              <el-icon :size="20" class="doc-icon-small" :class="row.type">
                <component :is="getDocIcon(row.type)" />
              </el-icon>
              <span>{{ row.name }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="category" label="Category" width="120">
          <template #default="{ row }">
            <el-tag :type="getCategoryTagType(row.category)" size="small">
              {{ row.category }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="type" label="Type" width="100">
          <template #default="{ row }">
            <span class="doc-type">{{ row.type.toUpperCase() }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="size" label="Size" width="100">
          <template #default="{ row }">
            {{ formatFileSize(row.size) }}
          </template>
        </el-table-column>
        <el-table-column prop="uploadedAt" label="Uploaded" width="150">
          <template #default="{ row }">
            {{ formatDate(row.uploadedAt) }}
          </template>
        </el-table-column>
        <el-table-column label="Actions" width="200" align="center">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleView(row)">
              <el-icon><View /></el-icon>
              View
            </el-button>
            <el-button size="small" @click="handleDownload(row)">
              <el-icon><Download /></el-icon>
              Download
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-if="filteredDocuments.length === 0" description="No documents found" />
    </el-card>

    <!-- Upload Dialog -->
    <el-dialog v-model="uploadDialogVisible" title="Upload Document" width="600px">
      <el-form :model="uploadForm" label-width="120px">
        <el-form-item label="Document">
          <el-upload
            ref="uploadRef"
            :auto-upload="false"
            :limit="1"
            :on-exceed="handleExceed"
            drag
          >
            <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
            <div class="el-upload__text">
              Drop file here or <em>click to upload</em>
            </div>
          </el-upload>
        </el-form-item>
        <el-form-item label="Category">
          <el-select v-model="uploadForm.category" placeholder="Select category">
            <el-option label="Legal" value="legal" />
            <el-option label="Financial" value="financial" />
            <el-option label="Investment" value="investment" />
            <el-option label="Compliance" value="compliance" />
            <el-option label="Other" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="Description">
          <el-input
            v-model="uploadForm.description"
            type="textarea"
            :rows="3"
            placeholder="Enter document description"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="uploadDialogVisible = false">Cancel</el-button>
        <el-button type="primary" @click="handleUploadSubmit">Upload</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import {
  Upload,
  Search,
  Grid,
  List,
  MoreFilled,
  View,
  Download,
  Share,
  Delete,
  UploadFilled,
  Document,
  Folder,
  Files,
} from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import type { UploadInstance } from 'element-plus';

interface DocumentItem {
  id: number;
  name: string;
  type: string;
  category: string;
  size: number;
  uploadedAt: string;
  uploadedBy: string;
}

const filters = ref({
  search: '',
  category: '',
  type: '',
});

const viewMode = ref<'grid' | 'list'>('grid');
const uploadDialogVisible = ref(false);
const uploadRef = ref<UploadInstance>();

const uploadForm = ref({
  category: '',
  description: '',
});

// Mock data
const documents = ref<DocumentItem[]>([
  {
    id: 1,
    name: 'Fund Agreement - Tech Growth Fund I.pdf',
    type: 'pdf',
    category: 'legal',
    size: 2458624,
    uploadedAt: '2024-01-15T10:30:00',
    uploadedBy: 'Admin',
  },
  {
    id: 2,
    name: 'Q4 2024 Financial Report.xlsx',
    type: 'excel',
    category: 'financial',
    size: 1234567,
    uploadedAt: '2024-01-10T14:20:00',
    uploadedBy: 'CFO',
  },
  {
    id: 3,
    name: 'Investment Memorandum - TechStart Inc.docx',
    type: 'word',
    category: 'investment',
    size: 987654,
    uploadedAt: '2024-01-05T09:15:00',
    uploadedBy: 'Investment Manager',
  },
  {
    id: 4,
    name: 'Due Diligence Checklist.pdf',
    type: 'pdf',
    category: 'compliance',
    size: 456789,
    uploadedAt: '2024-01-03T16:45:00',
    uploadedBy: 'Compliance Officer',
  },
  {
    id: 5,
    name: 'Portfolio Overview Presentation.pptx',
    type: 'ppt',
    category: 'investment',
    size: 3456789,
    uploadedAt: '2024-01-02T11:00:00',
    uploadedBy: 'Portfolio Manager',
  },
  {
    id: 6,
    name: 'Investor Agreement Template.docx',
    type: 'word',
    category: 'legal',
    size: 234567,
    uploadedAt: '2023-12-28T13:30:00',
    uploadedBy: 'Legal Team',
  },
]);

const filteredDocuments = computed(() => {
  return documents.value.filter((doc) => {
    const matchSearch = !filters.value.search ||
      doc.name.toLowerCase().includes(filters.value.search.toLowerCase());
    const matchCategory = !filters.value.category || doc.category === filters.value.category;
    const matchType = !filters.value.type || doc.type === filters.value.type;
    return matchSearch && matchCategory && matchType;
  });
});

const getDocIcon = (type: string) => {
  const iconMap: Record<string, any> = {
    pdf: Document,
    word: Document,
    excel: Document,
    ppt: Document,
    default: Files,
  };
  return iconMap[type] || iconMap.default;
};

const getCategoryTagType = (category: string) => {
  const typeMap: Record<string, any> = {
    legal: 'danger',
    financial: 'warning',
    investment: 'success',
    compliance: 'info',
    other: '',
  };
  return typeMap[category] || '';
};

const formatFileSize = (bytes: number) => {
  if (bytes >= 1048576) {
    return `${(bytes / 1048576).toFixed(2)} MB`;
  } else if (bytes >= 1024) {
    return `${(bytes / 1024).toFixed(2)} KB`;
  }
  return `${bytes} B`;
};

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleString();
};

const handleSearch = () => {
  // Search is handled by computed property
};

const handleFilter = () => {
  // Filter is handled by computed property
};

const handleUpload = () => {
  uploadDialogVisible.value = true;
};

const handleExceed = () => {
  ElMessage.warning('Only one file can be uploaded at a time');
};

const handleUploadSubmit = () => {
  ElMessage.success('Document uploaded successfully');
  uploadDialogVisible.value = false;
};

const handleView = (doc: DocumentItem) => {
  ElMessage.info(`Viewing: ${doc.name}`);
};

const handleDownload = (doc: DocumentItem) => {
  ElMessage.success(`Downloading: ${doc.name}`);
};

const handleShare = (doc: DocumentItem) => {
  ElMessage.info(`Sharing: ${doc.name}`);
};

const handleDelete = (doc: DocumentItem) => {
  ElMessageBox.confirm(
    `Are you sure you want to delete "${doc.name}"?`,
    'Delete Document',
    {
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel',
      type: 'warning',
    }
  ).then(() => {
    ElMessage.success('Document deleted');
  });
};
</script>

<style scoped lang="scss">
.documents {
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

  .filter-section {
    margin-bottom: 24px;
  }

  .documents-grid {
    .document-card {
      position: relative;
      background: white;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      padding: 16px;
      margin-bottom: 16px;
      cursor: pointer;
      transition: all 0.3s;

      &:hover {
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        transform: translateY(-2px);
      }

      .doc-icon {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 64px;
        height: 64px;
        margin: 0 auto 12px;
        border-radius: 8px;

        &.pdf {
          background: #fee2e2;
          color: #dc2626;
        }

        &.word {
          background: #dbeafe;
          color: #2563eb;
        }

        &.excel {
          background: #d1fae5;
          color: #059669;
        }

        &.ppt {
          background: #fed7aa;
          color: #ea580c;
        }
      }

      .doc-info {
        text-align: center;

        .doc-name {
          margin: 0 0 8px 0;
          font-size: 14px;
          font-weight: 500;
          color: #1f2937;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .doc-meta {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 8px;
          margin-bottom: 4px;

          .doc-size {
            font-size: 12px;
            color: #9ca3af;
          }
        }

        .doc-date {
          font-size: 12px;
          color: #9ca3af;
        }
      }

      .doc-actions {
        position: absolute;
        top: 8px;
        right: 8px;
      }
    }
  }

  .documents-list {
    .doc-name-cell {
      display: flex;
      align-items: center;
      gap: 8px;

      .doc-icon-small {
        &.pdf { color: #dc2626; }
        &.word { color: #2563eb; }
        &.excel { color: #059669; }
        &.ppt { color: #ea580c; }
      }
    }

    .doc-type {
      font-size: 12px;
      font-weight: 500;
      color: #6b7280;
    }
  }

  :deep(.el-upload-dragger) {
    padding: 40px;
  }
}
</style>
