<script setup lang="ts">
import { CheckSquare } from 'lucide-vue-next';
import { computed } from 'vue';
import TaskAssigneeAvatars from '@/components/task-views/TaskAssigneeAvatars.vue';
import TaskCompleteButton from '@/components/task-views/TaskCompleteButton.vue';
import TaskDueBadge from '@/components/task-views/TaskDueBadge.vue';
import TaskLabelsList from '@/components/task-views/TaskLabelsList.vue';
import type { TaskInterface } from '@/types/domain';
import { getChecklistRatio } from '@/utils/taskPresentation';

const props = defineProps<{
  task: TaskInterface;
  isSelected: boolean;
  showAccountBadge: boolean;
}>();

const emit = defineEmits<{
  open: [taskId: string];
  toggleComplete: [task: TaskInterface];
}>();

const checklistRatio = computed(() => getChecklistRatio(props.task));
</script>

<template>
  <div
    role="button"
    tabindex="0"
    @click="emit('open', task.id)"
    @keydown.enter.prevent="emit('open', task.id)"
    @keydown.space.prevent="emit('open', task.id)"
    :class="[
      'flex flex-col gap-2 px-4 py-3 md:grid md:grid-cols-12 md:gap-0 md:px-6 md:py-2.5 md:items-center hover:bg-indigo-50/30 active:bg-indigo-50/50 cursor-pointer text-xs border-b border-gray-50 transition-colors group',
      isSelected ? 'bg-indigo-50/50' : '',
    ]"
  >
    <!-- Task Name with Checkbox (mobile top row includes assignee on right) -->
    <div class="md:col-span-4 flex items-center justify-between gap-2 min-w-0 md:pr-3">
      <div class="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
        <TaskCompleteButton :completed="task.dueComplete" @toggle="emit('toggleComplete', task)" />

        <span
          :class="[
            'truncate font-medium text-gray-900 group-hover:text-modern-primary transition-colors',
            task.dueComplete ? 'line-through text-gray-400' : '',
          ]"
        >
          {{ task.name }}
        </span>

        <span
          v-if="checklistRatio"
          class="inline-flex items-center gap-1 text-[10px] text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded shrink-0"
          title="Checklist items"
        >
          <CheckSquare class="w-3 h-3 text-gray-400" />
          <span>{{ checklistRatio.done }}/{{ checklistRatio.total }}</span>
        </span>
      </div>

      <!-- Mobile Assignee avatar -->
      <div class="md:hidden shrink-0">
        <TaskAssigneeAvatars :members="task.assignedMembers" ring-class="ring-2 ring-white" />
      </div>
    </div>

    <!-- Mobile meta row wrapper (display: contents on md+ so columns align with 12-col grid) -->
    <div class="flex flex-wrap items-center gap-x-3 gap-y-1.5 pl-7 md:contents">
      <!-- Board & List -->
      <div class="md:col-span-3 flex items-center gap-1.5 min-w-0 md:pr-2 max-w-full">
        <span class="w-2 h-2 rounded-sm shrink-0" :style="{ backgroundColor: task.boardColor }" />
        <span class="truncate font-medium text-gray-700 text-[11px] md:text-xs">
          {{ task.boardName }}
        </span>
        <span class="text-gray-400 truncate text-[11px] md:text-xs">• {{ task.listName }}</span>
        <span
          v-if="showAccountBadge"
          class="text-[9px] px-1.5 py-0.2 rounded-full font-semibold shrink-0 border"
          :style="{
            color: task.accountColor,
            borderColor: `${task.accountColor}40`,
            backgroundColor: `${task.accountColor}12`,
          }"
          :title="`Account: ${task.accountLabel}`"
        >
          {{ task.accountLabel }}
        </span>
      </div>

      <!-- Due Date -->
      <div
        :class="[
          'md:col-span-2 flex items-center gap-1.5 md:pr-2',
          !task.due ? 'hidden md:flex' : '',
        ]"
      >
        <TaskDueBadge
          :due="task.due"
          :due-complete="task.dueComplete"
          :section="task.section"
          variant="pill"
          empty-text="-"
        />
      </div>

      <!-- Labels -->
      <div
        :class="[
          'md:col-span-2 flex flex-wrap items-center gap-1 md:pr-2',
          task.labels.length === 0 ? 'hidden md:flex' : '',
        ]"
      >
        <TaskLabelsList
          :labels="task.labels"
          :max-visible="2"
          max-width-class="max-w-[90px]"
          overflow-padding-class="px-1 py-0.5"
          show-empty-placeholder
        />
      </div>

      <!-- Desktop Assignee avatar -->
      <div class="hidden md:flex md:col-span-1 justify-end">
        <TaskAssigneeAvatars
          :members="task.assignedMembers"
          ring-class="ring-2 ring-white"
          show-empty-placeholder
        />
      </div>
    </div>
  </div>
</template>
