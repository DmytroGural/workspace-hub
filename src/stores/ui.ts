import { defineStore } from 'pinia';
import { ref } from 'vue';

export interface NewTaskInitialParams {
  idBoard?: string | null;
  idList?: string | null;
}

export const useUIStore = defineStore('ui', () => {
  const isNewTaskModalOpen = ref(false);
  const isSettingsModalOpen = ref(false);
  const isMobileSidebarOpen = ref(false);
  const newTaskInitialParams = ref<NewTaskInitialParams | null>(null);

  function openNewTaskModal(params?: NewTaskInitialParams | Event | null) {
    if (params && 'preventDefault' in params) {
      newTaskInitialParams.value = null;
    } else {
      newTaskInitialParams.value = (params as NewTaskInitialParams) || null;
    }
    isMobileSidebarOpen.value = false;
    isNewTaskModalOpen.value = true;
  }

  function closeNewTaskModal() {
    isNewTaskModalOpen.value = false;
    newTaskInitialParams.value = null;
  }

  function openSettingsModal() {
    isMobileSidebarOpen.value = false;
    isSettingsModalOpen.value = true;
  }

  function closeSettingsModal() {
    isSettingsModalOpen.value = false;
  }

  function openMobileSidebar() {
    isMobileSidebarOpen.value = true;
  }

  function closeMobileSidebar() {
    isMobileSidebarOpen.value = false;
  }

  function toggleMobileSidebar() {
    isMobileSidebarOpen.value = !isMobileSidebarOpen.value;
  }

  return {
    isNewTaskModalOpen,
    isSettingsModalOpen,
    isMobileSidebarOpen,
    newTaskInitialParams,
    openNewTaskModal,
    closeNewTaskModal,
    openSettingsModal,
    closeSettingsModal,
    openMobileSidebar,
    closeMobileSidebar,
    toggleMobileSidebar,
  };
});
