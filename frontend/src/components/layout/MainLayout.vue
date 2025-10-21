<template>
  <el-container class="main-layout">
    <el-aside :width="sidebarWidth" class="sidebar">
      <Sidebar :collapsed="sidebarCollapsed" />
    </el-aside>
    <el-container>
      <el-header class="header">
        <Header @toggle-sidebar="toggleSidebar" />
      </el-header>
      <el-main class="main-content">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import Header from './Header.vue';
import Sidebar from './Sidebar.vue';

const sidebarCollapsed = ref(false);

const sidebarWidth = computed(() => (sidebarCollapsed.value ? '64px' : '240px'));

const toggleSidebar = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value;
};
</script>

<style scoped lang="scss">
.main-layout {
  height: 100vh;
}

.sidebar {
  background: #001529;
  transition: width 0.3s;
  overflow-x: hidden;
}

.header {
  background: white;
  border-bottom: 1px solid #e5e7eb;
  padding: 0 24px;
  display: flex;
  align-items: center;
  height: 64px;
}

.main-content {
  background: #f9fafb;
  padding: 24px;
  overflow-y: auto;
}
</style>
