<template>
  <v-dialog v-model="isVisible" max-width="500px" @update:model-value="handleDialogChange">
    <v-card>
      <v-card-title>
        <span class="text-h5">{{ isEditMode ? 'Редактировать' : 'Добавить' }}</span>
      </v-card-title>

      <v-card-text>
        <v-container>
          <v-row>
            <v-col cols="12">
              <v-select
                v-model="itemType"
                :items="typeOptions"
                label="Тип элемента"
                variant="outlined"
                :disabled="isEditMode"
              />
            </v-col>
            
            <v-col cols="12">
              <v-text-field
                v-model="itemName"
                label="Название"
                variant="outlined"
                :rules="[v => !!v || 'Название обязательно']"
              />
            </v-col>

            <v-col cols="12" v-if="itemType === 'config'">
              <v-select
                v-model="selectedColumns"
                :items="availableColumnOptions"
                label="Колонки"
                variant="outlined"
                multiple
                chips
                :rules="[v => v.length > 0 || 'Выберите хотя бы одну колонку']"
              />
            </v-col>

            <v-col cols="12">
              <v-select
                v-model="parentGroup"
                :items="groupOptions"
                label="Родительская группа (необязательно)"
                variant="outlined"
                clearable
              />
            </v-col>
          </v-row>
        </v-container>
      </v-card-text>

      <v-card-actions>
        <v-spacer />
        <v-btn 
          variant="outlined" 
          @click="handleCancel"
        >
          Отмена
        </v-btn>
        <v-btn 
          color="primary" 
          variant="elevated" 
          @click="handleSave"
          :disabled="!isFormValid"
        >
          {{ isEditMode ? 'Сохранить' : 'Создать' }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface Props {
    modelValue: boolean;
    isEditMode: boolean;
    itemType: 'group' | 'config';
    itemName: string;
    selectedColumns: string[];
    parentGroup: string | null;
    typeOptions: Array<{ title: string; value: string; }>;
    availableColumnOptions: Array<{ title: string; value: string; }>;
    groupOptions: Array<{ title: string; value: string; }>;
    isFormValid: boolean;
}

const props = defineProps<Props>();

const emit = defineEmits<{
    'update:modelValue': [value: boolean];
    'update:itemType': [value: 'group' | 'config'];
    'update:itemName': [value: string];
    'update:selectedColumns': [value: string[]];
    'update:parentGroup': [value: string | null];
    'save': [];
    'cancel': [];
}>();

const isVisible = computed({
    get: () => props.modelValue,
    set: (value) => emit('update:modelValue', value)
});

const itemType = computed({
    get: () => props.itemType,
    set: (value) => emit('update:itemType', value)
});

const itemName = computed({
    get: () => props.itemName,
    set: (value) => emit('update:itemName', value)
});

const selectedColumns = computed({
    get: () => props.selectedColumns,
    set: (value) => emit('update:selectedColumns', value)
});

const parentGroup = computed({
    get: () => props.parentGroup,
    set: (value) => emit('update:parentGroup', value)
});

const handleDialogChange = (value: boolean) => {
    if (!value) {
        emit('cancel');
    }
};

const handleSave = () => {
    emit('save');
};

const handleCancel = () => {
    emit('cancel');
};
</script>
