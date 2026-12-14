<template>
    <h1>Manage Slots</h1>
    <TimeSlots/>
</template>

<script>
import TimeSlots from '../components/timeslot/TimeSlots.vue';

export default {
  name: 'ManageSlotsView',
  components: {
      TimeSlots
  }
}
</script>