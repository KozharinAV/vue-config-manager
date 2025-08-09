import { ref, computed } from 'vue';
import { useConfigStore } from '@/stores/configStore';
import type { Group, Config } from '@/types';

export function useConfigCrud() {
    const configStore = useConfigStore();

    // State for form data
    const isEditMode = ref(false);
    const itemType = ref<'group' | 'config'>('config');
    const itemName = ref('');
    const selectedColumns = ref<string[]>([]);
    const parentGroup = ref<string | null>(null);
    const currentItemId = ref<string | null>(null);

    // Options for form selects
    const typeOptions = [
        { title: 'Конфигурация', value: 'config' },
        { title: 'Группа', value: 'group' }
    ];

    const availableColumnOptions = computed(() => {
        return configStore.getAvailableColumns.map(col => ({
            title: col.name,
            value: col.id
        }));
    });

    const groupOptions = computed(() => {
        const options: { title: string; value: string; }[] = [];

        // Add all groups as parent options
        for (const [groupId, group] of configStore.groups) {
            options.push({
                title: group.name,
                value: groupId
            });
        }

        return options;
    });

    // Helper functions
    const generateId = (): string => {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    };

    const findParentGroup = (itemId: string): string | null => {
        for (const [groupId, group] of configStore.groups) {
            if (group.children.includes(itemId)) {
                return groupId;
            }
        }
        return null;
    };

    const resetForm = () => {
        isEditMode.value = false;
        itemType.value = 'config';
        itemName.value = '';
        selectedColumns.value = [];
        parentGroup.value = null;
        currentItemId.value = null;
    };

    // CRUD operations
    const createItem = () => {
        if (!itemName.value.trim()) {
            return false;
        }

        if (itemType.value === 'config' && selectedColumns.value.length === 0) {
            return false;
        }

        const id = generateId();

        if (itemType.value === 'group') {
            const newGroup: Group = {
                id,
                name: itemName.value.trim(),
                children: []
            };

            configStore.addGroup(newGroup, parentGroup.value || undefined);
        } else {
            const newConfig: Config = {
                id,
                name: itemName.value.trim(),
                columns: selectedColumns.value
            };

            configStore.addConfig(newConfig, parentGroup.value || undefined);
        }

        resetForm();
        return true;
    };

    const updateItem = () => {
        if (!currentItemId.value || !itemName.value.trim()) {
            return false;
        }

        if (itemType.value === 'config' && selectedColumns.value.length === 0) {
            return false;
        }

        const currentParent = findParentGroup(currentItemId.value);
        const newParent = parentGroup.value;

        // If parent changed, we need to move the item
        if (currentParent !== newParent) {
            // Remove from current parent
            if (currentParent) {
                const oldParentGroup = configStore.getGroup(currentParent);
                if (oldParentGroup) {
                    const childIndex = oldParentGroup.children.indexOf(currentItemId.value);
                    if (childIndex > -1) {
                        oldParentGroup.children.splice(childIndex, 1);
                        configStore.updateGroup(currentParent, oldParentGroup);
                    }
                }
            }

            // Add to new parent
            if (newParent) {
                const newParentGroup = configStore.getGroup(newParent);
                if (newParentGroup) {
                    newParentGroup.children.push(currentItemId.value);
                    configStore.updateGroup(newParent, newParentGroup);
                }
            }

            // Update tree structure after parent change
            configStore.updateTreeData();
        }

        // Update the item itself
        if (itemType.value === 'group') {
            configStore.updateGroup(currentItemId.value, {
                name: itemName.value.trim()
            });
        } else {
            configStore.updateConfig(currentItemId.value, {
                name: itemName.value.trim(),
                columns: selectedColumns.value
            });
        }

        resetForm();
        return true;
    };

    const deleteItem = (id: string, type: 'group' | 'config') => {
        if (type === 'group') {
            configStore.deleteGroup(id);
        } else {
            configStore.deleteConfig(id);
        }
        return true;
    };

    const prepareEdit = (nodeId: string, node: any) => {
        isEditMode.value = true;
        currentItemId.value = nodeId;
        itemType.value = node.type;
        itemName.value = node.name;

        // Find current parent group
        const currentParent = findParentGroup(nodeId);
        parentGroup.value = currentParent;

        if (node.type === 'config') {
            const config = configStore.getConfig(nodeId);
            if (config) {
                selectedColumns.value = [...config.columns];
            }
        }
    };

    const saveItem = () => {
        if (isEditMode.value) {
            return updateItem();
        } else {
            return createItem();
        }
    };

    return {
        // State
        isEditMode,
        itemType,
        itemName,
        selectedColumns,
        parentGroup,
        currentItemId,

        // Options
        typeOptions,
        availableColumnOptions,
        groupOptions,

        // Methods
        resetForm,
        prepareEdit,
        saveItem,
        deleteItem,

        // Validation
        isFormValid: computed<boolean>(() => {
            return !!itemName.value.trim() &&
                (itemType.value === 'group' || selectedColumns.value.length > 0);
        })
    };
}
