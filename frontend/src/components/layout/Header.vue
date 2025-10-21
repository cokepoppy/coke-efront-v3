<template>
  <div class="header-container">
    <div class="left">
      <el-button :icon="Fold" circle @click="emit('toggle-sidebar')" />
      <el-input
        v-model="searchQuery"
        placeholder="Search (Cmd+K)"
        :prefix-icon="Search"
        class="search-input"
        clearable
      />
    </div>

    <div class="right">
      <!-- Notifications -->
      <el-badge :value="3" class="notification-badge">
        <el-button :icon="Bell" circle />
      </el-badge>

      <!-- User Menu -->
      <el-dropdown @command="handleCommand">
        <div class="user-info">
          <el-avatar :size="36">{{ userInitials }}</el-avatar>
          <span class="username">{{ user?.fullName || user?.username }}</span>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="profile">
              <el-icon><User /></el-icon>
              Profile
            </el-dropdown-item>
            <el-dropdown-item command="settings">
              <el-icon><Setting /></el-icon>
              Settings
            </el-dropdown-item>
            <el-dropdown-item divided command="logout">
              <el-icon><SwitchButton /></el-icon>
              Logout
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { ElMessage } from 'element-plus';
import { Fold, Search, Bell, User, Setting, SwitchButton } from '@element-plus/icons-vue';

const emit = defineEmits(['toggle-sidebar']);

const router = useRouter();
const authStore = useAuthStore();
const searchQuery = ref('');

const user = computed(() => authStore.currentUser);

const userInitials = computed(() => {
  if (user.value?.fullName) {
    return user.value.fullName
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }
  return user.value?.username?.slice(0, 2).toUpperCase() || 'U';
});

const handleCommand = async (command: string) => {
  switch (command) {
    case 'profile':
      router.push('/profile');
      break;
    case 'settings':
      router.push('/settings');
      break;
    case 'logout':
      await authStore.logout();
      ElMessage.success('Logged out successfully');
      router.push('/login');
      break;
  }
};
</script>

<style scoped lang="scss">
.header-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.left {
  display: flex;
  align-items: center;
  gap: 16px;

  .search-input {
    width: 300px;
  }
}

.right {
  display: flex;
  align-items: center;
  gap: 16px;

  .notification-badge {
    cursor: pointer;
  }

  .user-info {
    display: flex;
    align-items: center;
    gap: 12px;
    cursor: pointer;

    .username {
      font-size: 14px;
      font-weight: 500;
    }
  }
}
</style>
