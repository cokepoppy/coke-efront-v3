<template>
  <div class="sidebar-container">
    <div class="logo">
      <h2 v-if="!collapsed">PE Mgmt</h2>
      <h2 v-else>PM</h2>
    </div>

    <el-menu
      :default-active="activeMenu"
      :collapse="collapsed"
      :router="true"
      background-color="#001529"
      text-color="#fff"
      active-text-color="#1E40AF"
      class="sidebar-menu"
    >
      <el-menu-item index="/" :route="{ name: 'Dashboard' }">
        <el-icon><DataBoard /></el-icon>
        <template #title>Dashboard</template>
      </el-menu-item>

      <el-sub-menu index="funds">
        <template #title>
          <el-icon><Folder /></el-icon>
          <span>Funds</span>
        </template>
        <el-menu-item index="/funds" :route="{ name: 'Funds' }">
          Fund List
        </el-menu-item>
        <el-menu-item index="/funds/create" :route="{ name: 'FundCreate' }">
          Create Fund
        </el-menu-item>
      </el-sub-menu>

      <el-menu-item index="/investors" :route="{ name: 'Investors' }">
        <el-icon><User /></el-icon>
        <template #title>Investors</template>
      </el-menu-item>

      <el-menu-item index="/investments" :route="{ name: 'Investments' }">
        <el-icon><TrendCharts /></el-icon>
        <template #title>Investments</template>
      </el-menu-item>

      <el-menu-item index="/deals">
        <el-icon><Briefcase /></el-icon>
        <template #title>Deal Pipeline</template>
      </el-menu-item>

      <el-menu-item index="/reports">
        <el-icon><Document /></el-icon>
        <template #title>Reports</template>
      </el-menu-item>

      <el-menu-item index="/documents">
        <el-icon><Files /></el-icon>
        <template #title>Documents</template>
      </el-menu-item>
    </el-menu>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import {
  DataBoard,
  Folder,
  User,
  TrendCharts,
  Briefcase,
  Document,
  Files,
} from '@element-plus/icons-vue';

defineProps<{
  collapsed: boolean;
}>();

const route = useRoute();

const activeMenu = computed(() => route.path);
</script>

<style scoped lang="scss">
.sidebar-container {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.logo {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 20px;
  font-weight: 700;
  border-bottom: 1px solid #ffffff20;

  h2 {
    margin: 0;
    transition: all 0.3s;
  }
}

.sidebar-menu {
  flex: 1;
  border-right: none;
  overflow-y: auto;
  overflow-x: hidden;

  &:not(.el-menu--collapse) {
    width: 240px;
  }
}

:deep(.el-sub-menu__title) {
  color: #fff;

  &:hover {
    background-color: #1e40af20;
  }
}

:deep(.el-menu-item) {
  &:hover {
    background-color: #1e40af20;
  }

  &.is-active {
    background-color: #1e40af40;
  }
}
</style>
