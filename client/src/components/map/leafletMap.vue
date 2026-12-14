<template>
 <div class="row">
    <div class="col">
      <time-preference @selectedStartDate="selectedStartDate = $event" @selectedEndDate="selectedEndDate = $event"/>
    </div>
  </div>
  <div class="row">
    <div class="col">
      <div id="mapContainer">
        <l-map ref="map" :zoom="zoom" :center="[57.7089, 11.9746]">
          <l-tile-layer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            layer-type="base"
            name="OpenStreetMap"
          ></l-tile-layer>
          <l-marker  v-for="data in dentists"
            :key="data._id"
            :lat-lng="data.location.coordinates"
              :icon= "isAvailable(data._id) ? availableIcon : unavailableIcon">
            <l-popup>
              <booking-slots 
              :bookings="bookings"
              :start-date="selectedStartDate"
              :end-date="selectedEndDate"
              :dentist-id="data._id"/>
            </l-popup>
          </l-marker>
        </l-map>
      </div>
    </div>
  </div>
</template>

<script>
import "leaflet/dist/leaflet.css"
import Leaflet from 'leaflet'
import { LMap, LTileLayer, LMarker, LPopup } from "@vue-leaflet/vue-leaflet"
import { Api } from '../../Api'
import BookingSlots from '../bookings/bookingSlots.vue'
import TimePreference from '../timePreference/timePreference.vue';



export default {
  components: {
    LMap,
    LTileLayer,
    LMarker,
    LPopup,
    BookingSlots,
    TimePreference,
  },
  
  data() {
    const availableIcon = new Leaflet.Icon({
      iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png",
      shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
      iconSize: [25, 41],
      iconAnchor: [12, 41],
    });

    const unavailableIcon = new Leaflet.Icon({
      iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png",
      shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
      iconSize: [25, 41],
      iconAnchor: [12, 41],
    });
    
    return {
      zoom: 12,
      dentists: [],
      bookings: [],
      selectedStartDate: '',
      selectedEndDate: '',
      bookingsEmpty: '',
      availableIcon,
      unavailableIcon
      
    };
  },
  
  methods: {

    isAvailable(dentistId) {      
       return this.bookings.some((booking) => {
        return (
          booking.dentistId === dentistId &&
          !booking.isBooked  &&
          (!this.selectedStartDate || new Date(booking.startTime) >= new Date(this.selectedStartDate)) &&
          (!this.selectedEndDate || new Date(booking.startTime) <= new Date(this.selectedEndDate))&&
          (new Date(booking.startTime) >= new Date())
          
        );
      });
    },
    
    async getDentists() {
      try {
       const response = await Api.get('v1/dentist/getAll')
       console.log('response', response.data)
       this.dentists = response.data.data
       console.log('dentists', this.dentists)
       console.log('empty', this.bookingsEmpty)
       
      }catch (error) {
        console.log('could not get locations of dentists', error)
      
    }
  },
  async getBookings() {
      try {
       const response = await Api.get('v1/booking/allBookings')
       console.log('response', response.data)
       this.bookings = response.data.data
       console.log('bookings', this.bookings)       
        
      }catch (error) {
        console.log('could not get locations of dentists', error)
    }
  },
  },
   mounted() {
     this.getDentists()
     this.getBookings()
  }
};
</script>

<style scoped>
#mapContainer {
  height: 80vh;
}
</style>