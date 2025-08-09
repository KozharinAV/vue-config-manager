<template>
  <v-app>
    <v-main>
      <div class="app-container">
        <Sidebar />
        <main class="main-content">
          <router-view />
        </main>
      </div>
    </v-main>
  </v-app>
</template>

<script setup lang="ts">
import Sidebar from '@/components/layout/Sidebar.vue';
</script>

<style scoped lang="scss">
.app-container {
  @include flex-row;
  height: 100vh;
}

.main-content {
  flex: 1;
  overflow: hidden;
  background-color: $background-primary;
}
</style>
