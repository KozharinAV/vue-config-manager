<template>
  <div class="tree-view">
    <div class="search-section">
      <v-text-field 
        v-model="searchQuery" 
        placeholder="Поиск конфигураций..."
        variant="outlined"
        density="compact"
        hide-details
        prepend-inner-icon="mdi-magnify"
        class="mb-4"
      />
    </div>

    <div class="tree-section">
             <TreeNode 
         v-for="item in filteredTreeData" 
         :key="item.id"
         :node="item"
         :active-items="activeItems"
         :open-items="openItems"
         @node-select="handleNodeSelect"
         @node-toggle="handleNodeToggle"
         @node-edit="handleNodeEdit"
         @node-delete="handleNodeDelete"
       />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useConfigStore } from '@/stores/configStore';
import TreeNode from './TreeNode.vue';
import type { TreeNode as TreeNodeType } from '@/types';

const router = useRouter();
const configStore = useConfigStore();

const emit = defineEmits<{
    'edit-item': [nodeId: string, node: TreeNodeType];
    'delete-item': [nodeId: string, node: TreeNodeType];
}>();

const searchQuery = ref('');
const activeItems = ref<string[]>([]);
const openItems = ref<string[]>([]);

const filteredTreeData = computed(() => {
    const data = configStore.getTreeData;
    if (!searchQuery.value) return data;

    const filterNodes = (nodes: TreeNodeType[]): TreeNodeType[] => {
        return nodes.filter(node => {
            const matchesSearch = node.name.toLowerCase().includes(searchQuery.value.toLowerCase());
            const hasMatchingChildren = node.children && filterNodes(node.children).length > 0;
            return matchesSearch || hasMatchingChildren;
        }).map(node => ({
            ...node,
            children: node.children ? filterNodes(node.children) : undefined
        }));
    };

    return filterNodes(data);
});

const handleNodeSelect = (nodeId: string, node: TreeNodeType) => {
    console.log('TreeView: Node selected:', nodeId, node);

    if (node && node.type === 'config') {
        console.log('TreeView: Config selected, navigating to:', nodeId);
        activeItems.value = [nodeId];
        router.push(`/config/${nodeId}`);
    }
};

const handleNodeToggle = (nodeId: string, isOpen: boolean) => {
    console.log('TreeView: Node toggle:', nodeId, isOpen);

    if (isOpen) {
        openItems.value = [...openItems.value, nodeId];
    } else {
        openItems.value = openItems.value.filter(id => id !== nodeId);
    }
};

const handleNodeEdit = (nodeId: string, node: TreeNodeType) => {
    console.log('TreeView: Edit node:', nodeId, node);
    // Emit to parent (Sidebar) to handle edit
    emit('edit-item', nodeId, node);
};

const handleNodeDelete = (nodeId: string, node: TreeNodeType) => {
    console.log('TreeView: Delete node:', nodeId, node);
    // Emit to parent (Sidebar) to handle delete
    emit('delete-item', nodeId, node);
};

onMounted(() => {
    configStore.initialize();
});
</script>

<style scoped lang="scss">
.tree-view {
    height: 100%;
    @include flex-column;
}

.search-section {
    padding: $spacing-lg;
    border-bottom: 1px solid $border-color;
}

.tree-section {
    flex: 1;
    overflow-y: auto;
    padding: $spacing-sm 0;
    @include custom-scrollbar;
}
</style>
