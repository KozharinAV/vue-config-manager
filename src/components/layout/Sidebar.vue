<template>
  <aside class="sidebar">
    <div class="sidebar-header">
      <div class="header-title">
        <h2>Конфигурации</h2>
      </div>
      <div class="header-actions">
        <v-btn
          icon="mdi-plus"
          size="small"
          variant="outlined"
          @click="showFormModal = true"
          title="Добавить группу или конфигурацию"
        />
      </div>
    </div>
    
    <div class="sidebar-content">
      <TreeView 
        @edit-item="handleEditItem"
        @delete-item="handleDeleteItem"
      />
    </div>

    <ItemFormModal
      v-model="showFormModal"
      :is-edit-mode="isEditMode"
      v-model:item-type="itemType"
      v-model:item-name="itemName"
      v-model:selected-columns="selectedColumns"
      v-model:parent-group="parentGroup"
      :type-options="typeOptions"
      :available-column-options="availableColumnOptions"
      :group-options="groupOptions"
      :is-form-valid="isFormValid"
      @save="handleSave"
      @cancel="handleCancel"
    />

    <ConfirmationModal
      v-model="showDeleteModal"
      title="Подтверждение удаления"
      :message="deleteMessage"
      confirm-text="Удалить"
      confirm-color="red-darken-1"
      :show-warning="itemToDelete?.type === 'group'"
      warning-message="Все вложенные элементы также будут удалены!"
      @confirm="handleConfirmDelete"
      @cancel="handleCancelDelete"
    />
  </aside>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import TreeView from '@/components/tree/TreeView.vue';
import ItemFormModal from '@/components/modals/ItemFormModal.vue';
import ConfirmationModal from '@/components/modals/ConfirmationModal.vue';
import { useConfigCrud } from '@/composables/useConfigCrud';

const {
  isEditMode,
  itemType,
  itemName,
  selectedColumns,
  parentGroup,
  typeOptions,
  availableColumnOptions,
  groupOptions,
  isFormValid,
  resetForm,
  prepareEdit,
  saveItem,
  deleteItem
} = useConfigCrud();

const showFormModal = ref(false);
const showDeleteModal = ref(false);

const itemToDelete = ref<{ id: string; name: string; type: string; } | null>(null);

const deleteMessage = computed(() => {
  if (!itemToDelete.value) return '';
  const itemTypeText = itemToDelete.value.type === 'group' ? 'группу' : 'конфигурацию';
  return `Вы уверены, что хотите удалить ${itemTypeText} "${itemToDelete.value.name}"?`;
});

const handleEditItem = (nodeId: string, node: any) => {
  console.log('Sidebar: Edit item:', nodeId, node);
  prepareEdit(nodeId, node);
  showFormModal.value = true;
};

const handleDeleteItem = (nodeId: string, node: any) => {
  console.log('Sidebar: Delete item:', nodeId, node);
  itemToDelete.value = {
    id: nodeId,
    name: node.name,
    type: node.type
  };
  showDeleteModal.value = true;
};

const handleSave = () => {
  const success = saveItem();
  if (success) {
    showFormModal.value = false;
  }
};

const handleCancel = () => {
  showFormModal.value = false;
  resetForm();
};

const handleConfirmDelete = () => {
  if (itemToDelete.value) {
    deleteItem(itemToDelete.value.id, itemToDelete.value.type as 'group' | 'config');
    showDeleteModal.value = false;
    itemToDelete.value = null;
  }
};

const handleCancelDelete = () => {
  showDeleteModal.value = false;
  itemToDelete.value = null;
};
</script>

<style scoped lang="scss">
.sidebar {
  width: $sidebar-width;
  background-color: $sidebar-background;
  border-right: 1px solid $sidebar-border;
  @include flex-column;
}

.sidebar-header {
  padding: $spacing-lg;
  border-bottom: 1px solid $border-color;
  @include flex-between;
  background-color: $sidebar-header-background;
}

.header-title {
  h2 {
    margin: 0;
    @include text-h2;
    color: $text-primary;
  }
}

.header-actions {
  @include flex-row;
  gap: $spacing-sm;
}

.sidebar-content {
  flex: 1;
  overflow: hidden;
}
</style>