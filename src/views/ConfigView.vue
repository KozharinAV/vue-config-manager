<template>
  <div class="config-view">
    <DataTable :config-id="configId" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import DataTable from '@/components/table/DataTable.vue';

interface Props {
    id: string;
}

const props = defineProps<Props>();

const configId = computed(() => {
    console.log('ConfigView: props.id:', props.id);
    return props.id;
});
</script>

<style scoped>
.config-view {
    height: 100%;
    padding: 0;
    background-color: #ffffff;
}
</style>
