<template>
  <v-dialog v-model="isVisible" max-width="400px" @update:model-value="handleDialogChange">
    <v-card>
      <v-card-title>
        <span class="text-h5">{{ title }}</span>
      </v-card-title>

      <v-card-text>
        <p>{{ message }}</p>
        <p v-if="showWarning" class="text-warning">
          <v-icon icon="mdi-alert" color="warning" />
          {{ warningMessage }}
        </p>
      </v-card-text>

      <v-card-actions>
        <v-spacer />
        <v-btn 
          color="blue-darken-1" 
          variant="text" 
          @click="handleCancel"
        >
          {{ cancelText }}
        </v-btn>
        <v-btn 
          :color="confirmColor" 
          variant="text" 
          @click="handleConfirm"
        >
          {{ confirmText }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface Props {
    modelValue: boolean;
    title?: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    confirmColor?: string;
    showWarning?: boolean;
    warningMessage?: string;
}

const props = withDefaults(defineProps<Props>(), {
    title: 'Подтверждение',
    confirmText: 'Подтвердить',
    cancelText: 'Отмена',
    confirmColor: 'primary',
    showWarning: false,
    warningMessage: ''
});

const emit = defineEmits<{
    'update:modelValue': [value: boolean];
    'confirm': [];
    'cancel': [];
}>();

const isVisible = computed({
    get: () => props.modelValue,
    set: (value) => emit('update:modelValue', value)
});

const handleDialogChange = (value: boolean) => {
    if (!value) {
        emit('cancel');
    }
};

const handleConfirm = () => {
    emit('confirm');
};

const handleCancel = () => {
    emit('cancel');
};
</script>
