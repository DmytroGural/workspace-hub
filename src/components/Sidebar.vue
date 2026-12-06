<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useDismissibleLayer } from '@/composables/useDismissibleLayer';
import { useAccountsStore, useFiltersStore, useProvidersStore, useUIStore } from '@/stores';
import type { FilterSection } from '@/types/domain';
import SidebarAccountsSection from './sidebar/SidebarAccountsSection.vue';
import SidebarBoardsSection from './sidebar/SidebarBoardsSection.vue';
import SidebarHeader from './sidebar/SidebarHeader.vue';
import SidebarPagesNav from './sidebar/SidebarPagesNav.vue';
import SidebarSmartFilters from './sidebar/SidebarSmartFilters.vue';

const route = useRoute();
const router = useRouter();

const accountsStore = useAccountsStore();
const filtersStore = useFiltersStore();
const providersStore = useProvidersStore();
const uiStore = useUIStore();

const { enabledAccounts } = storeToRefs(accountsStore);
const { selectedAccountId, visibleBoards, globalMetrics } = storeToRefs(filtersStore);
const { isMobileSidebarOpen } = storeToRefs(uiStore);
const { openNewTaskModal, closeMobileSidebar } = uiStore;
const { getProviderName } = providersStore;

const isDashboardActive = computed(() => route.name === 'dashboard');
const isTasksAllActive = computed(
  () => route.name === 'tasks' && (!route.query.filter || route.query.filter === 'all'),
);
const currentFilter = computed(() =>
  route.name === 'tasks' ? String(route.query.filter || 'all') : '',
);
const activeBoardId = computed(() =>
  route.name === 'board' ? String(route.params.boardId || '') : null,
);
const isAllBoardsActive = computed(() => activeBoardId.value === null && route.name === 'tasks');
const uncompletedCount = computed(() => globalMetrics.value.total - globalMetrics.value.completed);

useDismissibleLayer({
  isActive: () => isMobileSidebarOpen.value,
  onDismiss: closeMobileSidebar,
  dismissOnOutsideClick: false,
  dismissOnEscape: true,
});

// Auto-close mobile drawer on route navigation
watch(
  () => route.fullPath,
  () => {
    closeMobileSidebar();
  },
);

function goToFilter(filter: FilterSection) {
  closeMobileSidebar();
  router.push({
    name: 'tasks',
    query: {
      view: 'list',
      filter,
    },
  });
}

function handleSelectAccount(accountId: string | null) {
  selectedAccountId.value = accountId;
  closeMobileSidebar();
}
</script>

<template>
  <!-- Mobile Backdrop -->
  <Transition name="fade">
    <button
      v-if="isMobileSidebarOpen"
      type="button"
      aria-label="Close navigation menu"
      @click="closeMobileSidebar"
      class="fixed inset-0 z-30 bg-black/50 backdrop-blur-[1px] lg:hidden cursor-default border-0"
    />
  </Transition>

  <aside
    :class="[
      'fixed inset-y-0 left-0 z-40 w-72 max-w-[85vw] lg:static lg:z-auto lg:w-64 lg:max-w-none',
      'bg-modern-sidebar text-gray-300 flex flex-col h-full border-r border-[#2d2e32] select-none shrink-0',
      'transition-transform duration-200 ease-out lg:translate-x-0 shadow-2xl lg:shadow-none',
      isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full',
    ]"
  >
    <SidebarHeader @add-task="openNewTaskModal()" @close-mobile="closeMobileSidebar" />

    <!-- Main Navigation Section -->
    <div class="flex-1 overflow-y-auto px-2 space-y-6 text-xs mt-4">
      <SidebarPagesNav
        :is-dashboard-active="isDashboardActive"
        :is-tasks-all-active="isTasksAllActive"
        :total-tasks-count="globalMetrics.total"
        :uncompleted-count="uncompletedCount"
      />

      <SidebarSmartFilters
        :current-filter="currentFilter"
        :metrics="globalMetrics"
        @select-filter="goToFilter"
      />

      <SidebarBoardsSection
        :boards="visibleBoards"
        :active-board-id="activeBoardId"
        :is-all-boards-active="isAllBoardsActive"
        :total-tasks-count="globalMetrics.total"
        :get-provider-name="getProviderName"
      />
    </div>

    <div
      v-if="enabledAccounts.length"
      class="p-3 border-t border-[#2d2e32] bg-[#1a1b1d] space-y-2 text-xs"
    >
      <SidebarAccountsSection
        :accounts="enabledAccounts"
        :selected-account-id="selectedAccountId"
        @select-account="handleSelectAccount"
      />
    </div>
  </aside>
</template>
