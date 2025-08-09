import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { Group, Config, TreeNode, Column } from '@/types';

export const useConfigStore = defineStore('config', () => {
    const groups = ref<Map<string, Group>>(new Map());
    const configs = ref<Map<string, Config>>(new Map());
    const treeData = ref<TreeNode[]>([]);

    // Available columns for configs
    const availableColumns = ref<Column[]>([
        { id: 'id', name: 'ID', key: 'id', sortable: true, filterable: true },
        { id: 'name', name: 'Название', key: 'name', sortable: true, filterable: true },
        { id: 'description', name: 'Описание', key: 'description', sortable: false, filterable: true },
        { id: 'price', name: 'Цена', key: 'price', sortable: true, filterable: true },
        { id: 'category', name: 'Категория', key: 'category', sortable: true, filterable: true },
        { id: 'stock', name: 'Остаток', key: 'stock', sortable: true, filterable: true },
        { id: 'sku', name: 'Артикул', key: 'sku', sortable: true, filterable: true },
        { id: 'image_url', name: 'URL изображения', key: 'image_url', sortable: false, filterable: false }
    ]);

    // Computed properties
    const getAvailableColumns = computed(() => availableColumns.value);
    const getTreeData = computed(() => treeData.value);

    // Methods
    const addGroup = (group: Group, parentId?: string) => {
        groups.value.set(group.id, group);
        if (parentId && groups.value.has(parentId)) {
            const parent = groups.value.get(parentId)!;
            if (!parent.children.includes(group.id)) {
                parent.children.push(group.id);
                groups.value.set(parentId, parent);
            }
        }
        updateTreeData();
        saveToLocalStorage();
    };

    const updateGroup = (id: string, updates: Partial<Group>) => {
        const group = groups.value.get(id);
        if (group) {
            groups.value.set(id, { ...group, ...updates });
            updateTreeData();
            saveToLocalStorage();
        }
    };

    const deleteGroup = (id: string) => {
        // Remove from parent's children first
        for (const [groupId, group] of groups.value) {
            const childIndex = group.children.indexOf(id);
            if (childIndex > -1) {
                group.children.splice(childIndex, 1);
                groups.value.set(groupId, group);
            }
        }

        // Delete the group and all its children recursively
        const deleteRecursive = (groupId: string) => {
            const group = groups.value.get(groupId);
            if (group) {
                // Delete all children first
                for (const childId of group.children) {
                    if (groups.value.has(childId)) {
                        deleteRecursive(childId);
                    } else if (configs.value.has(childId)) {
                        configs.value.delete(childId);
                    }
                }
                groups.value.delete(groupId);
            }
        };

        deleteRecursive(id);
        updateTreeData();
        saveToLocalStorage();
    };

    const addConfig = (config: Config, parentId?: string) => {
        configs.value.set(config.id, config);
        if (parentId && groups.value.has(parentId)) {
            const parent = groups.value.get(parentId)!;
            if (!parent.children.includes(config.id)) {
                parent.children.push(config.id);
                groups.value.set(parentId, parent);
            }
        }
        updateTreeData();
        saveToLocalStorage();
    };

    const updateConfig = (id: string, updates: Partial<Config>) => {
        const config = configs.value.get(id);
        if (config) {
            configs.value.set(id, { ...config, ...updates });
            updateTreeData();
            saveToLocalStorage();
        }
    };

    const deleteConfig = (id: string) => {
        configs.value.delete(id);
        // Remove from parent's children
        for (const [groupId, group] of groups.value) {
            const childIndex = group.children.indexOf(id);
            if (childIndex > -1) {
                group.children.splice(childIndex, 1);
                groups.value.set(groupId, group);
            }
        }
        updateTreeData();
        saveToLocalStorage();
    };

    const getConfig = (id: string) => {
        return configs.value.get(id);
    };

    const getGroup = (id: string) => {
        return groups.value.get(id);
    };

    const updateTreeData = () => {
        // Helper function to check if an item is a root item (not a child of any group)
        const isRootItem = (id: string): boolean => {
            for (const [, group] of groups.value) {
                if (group.children.includes(id)) {
                    return false;
                }
            }
            return true;
        };

        // Helper function to build tree recursively
        const buildTree = (parentId: string | null): TreeNode[] => {
            const children: TreeNode[] = [];

            // Find groups that have this parent
            for (const [id, group] of groups.value) {
                // Check if this group should be under the current parent
                const isRoot = parentId === null && isRootItem(id);
                const isChild = parentId && groups.value.has(parentId) &&
                    groups.value.get(parentId)!.children.includes(id);

                if (isRoot || isChild) {
                    const node: TreeNode = {
                        id,
                        name: group.name,
                        type: 'group',
                        children: buildTree(id),
                        expanded: false
                    };
                    children.push(node);
                }
            }

            // Find configs that belong to this parent
            for (const [id, config] of configs.value) {
                // Check if this config should be under the current parent
                const isRoot = parentId === null && isRootItem(id);
                const isChild = parentId && groups.value.has(parentId) &&
                    groups.value.get(parentId)!.children.includes(id);

                if (isRoot || isChild) {
                    const node: TreeNode = {
                        id,
                        name: config.name,
                        type: 'config',
                        expanded: false
                    };
                    children.push(node);
                }
            }

            return children;
        };

        treeData.value = buildTree(null);
        console.log('Tree data updated:', treeData.value);
    };

    const saveToLocalStorage = () => {
        try {
            const groupsData = Array.from(groups.value.entries());
            const configsData = Array.from(configs.value.entries());

            localStorage.setItem('configManager_groups', JSON.stringify(groupsData));
            localStorage.setItem('configManager_configs', JSON.stringify(configsData));
        } catch (error) {
            console.error('Error saving to localStorage:', error);
        }
    };

    const loadFromLocalStorage = () => {
        try {
            const groupsData = localStorage.getItem('configManager_groups');
            const configsData = localStorage.getItem('configManager_configs');

            if (groupsData) {
                const parsedGroups = JSON.parse(groupsData);
                groups.value = new Map(parsedGroups);
            }

            if (configsData) {
                const parsedConfigs = JSON.parse(configsData);
                configs.value = new Map(parsedConfigs);
            }

            // If no data in localStorage, initialize default data
            if (!groupsData && !configsData) {
                initializeDefaultData();
            } else {
                updateTreeData();
            }
        } catch (error) {
            console.error('Error loading from localStorage:', error);
            initializeDefaultData();
        }
    };

    const initializeDefaultData = () => {
        // Create default groups
        const rootGroup: Group = {
            id: 'root',
            name: 'Все конфигурации',
            children: ['electronics', 'clothing', 'products', 'inventory']
        };

        const electronicsGroup: Group = {
            id: 'electronics',
            name: 'Электроника',
            children: ['nested-electronics', 'electronics-config']
        };

        const nestedElectronicsGroup: Group = {
            id: 'nested-electronics',
            name: 'Компьютеры',
            children: ['computers-config']
        };

        const clothingGroup: Group = {
            id: 'clothing',
            name: 'Одежда',
            children: ['clothing-config']
        };

        // Create default configs
        const productsConfig: Config = {
            id: 'products',
            name: 'Продукты',
            columns: ['id', 'name', 'price', 'category', 'stock']
        };

        const inventoryConfig: Config = {
            id: 'inventory',
            name: 'Инвентарь',
            columns: ['id', 'name', 'sku', 'stock', 'category']
        };

        const electronicsConfig: Config = {
            id: 'electronics-config',
            name: 'Электронные товары',
            columns: ['id', 'name', 'price', 'category', 'description']
        };

        const computersConfig: Config = {
            id: 'computers-config',
            name: 'Компьютерные комплектующие',
            columns: ['id', 'name', 'price', 'sku', 'stock']
        };

        const clothingConfig: Config = {
            id: 'clothing-config',
            name: 'Одежда',
            columns: ['id', 'name', 'price', 'category', 'description']
        };

        // Add all groups and configs
        groups.value.set(rootGroup.id, rootGroup);
        groups.value.set(electronicsGroup.id, electronicsGroup);
        groups.value.set(nestedElectronicsGroup.id, nestedElectronicsGroup);
        groups.value.set(clothingGroup.id, clothingGroup);

        configs.value.set(productsConfig.id, productsConfig);
        configs.value.set(inventoryConfig.id, inventoryConfig);
        configs.value.set(electronicsConfig.id, electronicsConfig);
        configs.value.set(computersConfig.id, computersConfig);
        configs.value.set(clothingConfig.id, clothingConfig);

        updateTreeData();
        saveToLocalStorage();
    };

    const initialize = () => {
        console.log('Store initialize() called');
        loadFromLocalStorage();
    };

    return {
        groups,
        configs,
        treeData,
        getAvailableColumns,
        getTreeData,
        addGroup,
        updateGroup,
        deleteGroup,
        addConfig,
        updateConfig,
        deleteConfig,
        getConfig,
        getGroup,
        updateTreeData,
        initialize
    };
});
