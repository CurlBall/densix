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

<script>
export default {
    mounted() {
      try {
        const user = localStorage.getItem('userID')
        if (user) {
          return
        }
      }catch(e) {
        console.log(e)
        this.$router.push('/')
      }
    }
  }
</script>

<style scoped>
</style>