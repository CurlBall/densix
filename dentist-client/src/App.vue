<template>
  <div>
    <Layout v-if="$route.meta.layout">
      <RouterView/>
    </Layout>
    <RouterView v-else />
  </div>
</template>

<script setup>
  import { RouterView } from 'vue-router'
  import Layout from './components/layout/Layout.vue'
</script>