<template>
  <div class="row">
    <div class="col-md-12 col-lg-8">
      <h2>Find Dentist</h2>
      <div class="section">
        <leafletMap/>
      </div>
    </div>  
    <div class="col-md-12 col-lg-4">
      <h2>Upcoming Appointments</h2>
      <div class="section">
        <patientList/>
      </div>
    </div>  
  </div>   
</template>

<script>
import patientList from '../components/patientList/patientList.vue';
import leafletMap from '../components/map/leafletMap.vue';


export default {
  name: 'Start',
  components: {
    patientList,
    leafletMap
  }
}
</script>

<style scoped>
.section {
  justify-content: center;
  background-color: #fff;
  margin: 10px;
  box-shadow: 0px 4px 10px rgba(0, 0, 0, 0.1);
  border-radius: 5px;
  padding: 10px;
}
h2 {
  font-family: Georgia, 'Times New Roman', Times, serif;
}
</style>