<script setup>
  import navBar from '../navigation/Navigation.vue'
</script>

<template>
    <div id="layout">
      <navBar/>
      <div id="main">
        <div id="main-content">
          <RouterView/>
        </div>
      </div>
    </div>
  </template>

  <style scoped>
    #layout{
      display: flex;
      flex-direction: column;
      height: 100vh;
      overflow: hidden;
    }
    #main{
      flex: 1;
      overflow: hidden;
      width: 100%;
    }
    #main-content{
      padding: 20px;
      background: #f2f7eb;
      overflow-y: auto;
      max-height: 100%; 
    }
  </style>
  