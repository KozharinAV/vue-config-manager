<template>
  <div class="data-table">
    <div class="table-header">
      <div class="table-title">
        <h2>{{ configTitle }}</h2>
        <span v-if="tableData.length > 0" class="data-count">
          {{ totalItems }} записей{{ totalItems !== tableData.length ? ` (отфильтровано из ${tableData.length})` : '' }}
        </span>
      </div>
      
      <div class="table-actions">
        <v-text-field
          v-model="searchQuery"
          placeholder="Поиск в таблице..."
          variant="outlined"
          density="compact"
          hide-details
          prepend-inner-icon="mdi-magnify"
          class="search-field"
        />
      </div>
    </div>

    <div class="table-container">
                   <v-data-table
        v-if="config && tableData.length > 0"
        :headers="tableHeaders"
        :items="filteredData"
        :loading="loading"
        :items-per-page="itemsPerPage"
        :items-per-page-options="itemsPerPageOptions"
        :page="currentPage"
        @update:page="currentPage = $event"
        @update:items-per-page="itemsPerPage = $event"
        class="elevation-1"
        hover
        show-current-page
      >
         <template v-slot:no-data>
           <div class="no-data">
             <v-icon icon="mdi-database-off" size="large" color="grey" />
             <p>Нет данных для отображения</p>
           </div>
         </template>
       </v-data-table>

      <div v-else-if="!config" class="no-config">
        <v-icon icon="mdi-file-document-outline" size="large" color="grey" />
        <h3>Выберите конфигурацию</h3>
        <p>Выберите конфигурацию из списка слева для отображения данных</p>
      </div>

      <div v-else class="loading-state">
        <v-progress-circular indeterminate color="primary" />
        <p>Загрузка данных...</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, onMounted } from 'vue';
import { useConfigStore } from '@/stores/configStore';
import { generateDataForConfig } from '@/utils/dataGenerator';
import type { TableData } from '@/types';

interface Props {
  configId: string;
}

const props = defineProps<Props>();

const configStore = useConfigStore();

const tableData = ref<TableData[]>([]);
const loading = ref(false);
const searchQuery = ref('');

// Pagination
const currentPage = ref(1);
const itemsPerPage = ref(20);
const itemsPerPageOptions = [
  { value: 10, title: '10' },
  { value: 20, title: '20' },
  { value: 50, title: '50' },
  { value: 100, title: '100' },
  { value: -1, title: 'Все' }
];

const config = computed(() => {
  if (!props.configId || props.configId === 'default') return null;
  return configStore.getConfig(props.configId);
});

const configTitle = computed(() => {
  return config.value?.name || 'Конфигурация не выбрана';
});

const tableHeaders = computed(() => {
  if (!config.value) return [];

  const availableColumns = configStore.getAvailableColumns;
  const headers = config.value.columns
    .map(columnId => {
      const column = availableColumns.find(col => col.id === columnId);
      return column ? {
        title: column.name,
        key: column.key,
        sortable: column.sortable,
        align: 'start' as const
      } : null;
    })
    .filter((header): header is NonNullable<typeof header> => header !== null);

  console.log('DataTable: Generated headers:', headers);
  return headers;
});

const filteredData = computed(() => {
  if (!searchQuery.value) return tableData.value;

  const query = searchQuery.value.toLowerCase();
  return tableData.value.filter(item => {
    return Object.values(item).some(value =>
      String(value).toLowerCase().includes(query)
    );
  });
});

const totalItems = computed(() => filteredData.value.length);

const loadData = async () => {
  if (!config.value) {
    tableData.value = [];
    return;
  }

  console.log('DataTable: Loading data for config:', config.value.name);
  loading.value = true;

  try {
    const data = await generateDataForConfig(config.value, () => configStore.getAvailableColumns);
    tableData.value = data;
    console.log('DataTable: Loaded', data.length, 'items');
    console.log('DataTable: Sample data item:', data[0]);
  } catch (error) {
    console.error('DataTable: Error loading data:', error);
    tableData.value = [];
  } finally {
    loading.value = false;
  }
};



watch(() => props.configId, (newId, oldId) => {
  console.log('DataTable: Config ID changed from', oldId, 'to', newId);
  if (newId && newId !== 'default') {
    loadData();
  } else {
    tableData.value = [];
  }
  // Reset pagination when config changes
  currentPage.value = 1;
}, { immediate: true });

// Reset pagination when search changes
watch(searchQuery, () => {
  currentPage.value = 1;
});

onMounted(() => {
  console.log('DataTable: Component mounted, configId:', props.configId);
  if (props.configId && props.configId !== 'default') {
    loadData();
  }
});
</script>

<style scoped lang="scss">
.data-table {
  height: 100%;
  @include flex-column;
}

.table-header {
  padding: $spacing-lg;
  border-bottom: 1px solid $border-color;
  @include flex-between;
  background-color: $background-primary;
}

.table-title {
  @include flex-row;
  align-items: center;
  gap: $spacing-md;

  h2 {
    margin: 0;
    @include text-h1;
    color: $text-primary;
  }
}

.data-count {
  color: $text-secondary;
  @include text-small;
}

.table-actions {
  @include flex-row;
  gap: $spacing-md;
}

.search-field {
  width: 300px;
}

.table-container {
  flex: 1;
  overflow: hidden;
}

.cell-content {
  padding: $spacing-sm 0;
}

.table-image {
  width: 40px;
  height: 40px;
  object-fit: cover;
  border-radius: $border-radius-sm;
}

.no-data,
.no-config,
.loading-state {
  @include flex-center;
  @include flex-column;
  height: 300px;
  color: $text-secondary;
  text-align: center;

  p {
    margin: $spacing-lg 0 0 0;
    @include text-body;
  }
}

.no-config {
  h3 {
    margin: $spacing-lg 0 $spacing-sm 0;
    @include text-h3;
    color: $text-primary;
  }
}
</style>
