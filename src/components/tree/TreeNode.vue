<template>
  <div class="tree-node">
    <div 
      class="node-content"
      :class="{
        'active': activeItems.includes(node.id),
        'group': node.type === 'group',
        'config': node.type === 'config'
      }"
      @click="handleNodeClick"
    >
      <v-icon 
        v-if="node.type === 'group' && node.children && node.children.length > 0"
        :icon="isOpen ? 'mdi-chevron-down' : 'mdi-chevron-right'"
        size="small"
        class="expand-icon"
        @click.stop="toggleNode"
      />
      <div v-else class="expand-placeholder"></div>
      
      <v-icon 
        :icon="node.type === 'group' ? 'mdi-folder' : 'mdi-file-document'"
        :color="node.type === 'group' ? 'primary' : 'secondary'"
        size="small"
        class="node-icon"
      />
      
      <span class="node-title">{{ node.name }}</span>
      
      <div class="node-actions" @click.stop>
        <v-btn
          icon="mdi-pencil"
          size="x-small"
          variant="text"
          @click="editNode"
          title="Редактировать"
          class="action-btn"
        />
        <v-btn
          icon="mdi-delete"
          size="x-small"
          variant="text"
          @click="deleteNode"
          title="Удалить"
          class="action-btn delete-btn"
        />
      </div>
    </div>
    
    <div 
      v-if="node.children && node.children.length > 0 && isOpen"
      class="node-children"
    >
      <TreeNode 
        v-for="child in node.children"
        :key="child.id"
        :node="child"
        :active-items="activeItems"
        :open-items="openItems"
                 @node-select="(nodeId, node) => $emit('node-select', nodeId, node)"
         @node-toggle="(nodeId, isOpen) => $emit('node-toggle', nodeId, isOpen)"
         @node-edit="(nodeId, node) => $emit('node-edit', nodeId, node)"
         @node-delete="(nodeId, node) => $emit('node-delete', nodeId, node)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { TreeNode as TreeNodeType } from '@/types';

interface Props {
  node: TreeNodeType;
  activeItems: string[];
  openItems: string[];
}

const props = defineProps<Props>();

const emit = defineEmits<{
  'node-select': [nodeId: string, node: TreeNodeType];
  'node-toggle': [nodeId: string, isOpen: boolean];
  'node-edit': [nodeId: string, node: TreeNodeType];
  'node-delete': [nodeId: string, node: TreeNodeType];
}>();

const isOpen = computed(() => props.openItems.includes(props.node.id));

const toggleNode = () => {
  if (props.node.type === 'group') {
    emit('node-toggle', props.node.id, !isOpen.value);
  }
};

const handleNodeClick = () => {
  if (props.node.type === 'config') {
    emit('node-select', props.node.id, props.node);
  }
};

const editNode = () => {
  emit('node-edit', props.node.id, props.node);
};

const deleteNode = () => {
  emit('node-delete', props.node.id, props.node);
};
</script>

<style scoped lang="scss">
.tree-node {
  width: 100%;
}

.node-content {
  @include flex-row;
  align-items: center;
  padding: $spacing-sm $spacing-lg;
  border-radius: $border-radius-sm;
  cursor: pointer;
  transition: background-color $transition-fast;
  margin: 2px $spacing-sm;

  &:hover {
    background-color: rgba($text-primary, 0.04);

    .node-actions {
      opacity: 1;
    }
  }

  &.active {
    background-color: rgba($primary-color, 0.12);
    border-left: 3px solid $primary-color;
  }

  &.group {
    cursor: pointer;
  }

  &.config {
    cursor: pointer;

    &:hover {
      background-color: rgba($primary-color, 0.08);
    }
  }
}

.expand-icon {
  margin-right: $spacing-sm;
  cursor: pointer;
}

.expand-placeholder {
  width: 24px;
  margin-right: $spacing-sm;
}

.node-icon {
  margin-right: $spacing-md;
}

.node-title {
  flex: 1;
  font-size: $font-size-sm;
  @include text-truncate;
}

.node-actions {
  @include flex-row;
  gap: $spacing-xs;
  opacity: 0;
  transition: opacity $transition-fast;
}

.action-btn {
  min-width: 24px !important;
  width: 24px !important;
  height: 24px !important;
}

.delete-btn:hover {
  color: $error-color !important;
}

.node-children {
  margin-left: 24px;
}
</style>
