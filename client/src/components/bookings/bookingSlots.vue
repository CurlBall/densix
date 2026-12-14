<template>
   <div class="container">
    <h3>Booking Calendar</h3>
    <vue-cal 
      class="vuecal--blue-theme"
      style="height: 400px;"
      :disable-views="['years', 'year']"
      :events="filterBookings"
      :time-from="8 * 60"
      :time-to="19 * 60"
      :time-step="30"
      hide-weekends
      small
      :on-event-click="handleBookingClick"
     />
      <b-modal
      v-model="confirmationModal"
      title="Booking Confirmation"
      @ok="confirmBooking"
      ok-title="Confirm"
      ok-variant="success"
      cancel-title="Cancel">
        <p>would you like to book this appointment at {{ new Date(selectedTimeSlot.start).toLocaleString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric', 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: false
        }) }}?</p>
      </b-modal>
    <b-toast
      v-model="showToast"
      :auto-hide-delay="5000"
      variant="success"
      title="Booking Confirmed">
      {{ toastMessage }}
    </b-toast>
   </div>
</template>

<script>
import { Api } from '../../Api'
import VueCal from 'vue-cal'
import 'vue-cal/dist/vuecal.css'




export default {
    components: {
          VueCal
          
    },
    name: 'bookingSlots',
      props: {
    bookings: {
      type: Array,
      required: false
    },
    dentistId: {
      type: String, 
      required: true
    },
    startDate: {
      type: String,
      required: false
    },
    endDate: {
      type: String,
      required: false
    },
  },


data() {
  return {
    filterBookings: [],
    selectedTimeSlot: {},
    confirmationModal: false,
    toastMessage: '',
    showToast: false,
    booking: Object,
    patchedBooking:Object
  }
},

watch: {
  //update the array of filtered bookings when the props change
  bookings() {
    this.getFilterBookings();
  },
  startDate() {
    this.getFilterBookings();
  },
  endDate() {
    this.getFilterBookings();
  }
},
mounted() {
  this.getFilterBookings();
},

  
methods: {
  //TODO add the user that is logged in to the booking
  async handleBookingClick(event) {
    this.selectedTimeSlot = event
    this.confirmationModal = true
  },

  async confirmBooking() {
    try{
      const getBookingIDVersion = await Api.get('v1/booking/oneBooking/'+ this.selectedTimeSlot.id)
      this.booking = getBookingIDVersion.data.data;
      const versionKey = this.booking.__v;
      console.log(`And that is the evrsionKey:${versionKey}`);

      const response = await Api.patch('v1/booking/edit/'+ this.selectedTimeSlot.id,{
        "isBooked" : true,
        "patientId" : localStorage.getItem('userID'),
        "_id" : this.selectedTimeSlot.id,
        "__v": versionKey,
      });
      this.patchedBooking = response.data.data
      console.log(this.patchedBooking);
      if(response.status === 200){
        window.location.reload();
      }
      console.log(this.selectedTimeSlot.id)
      this.filterBookings = this.filterBookings.filter(
      booking => booking.id !== this.selectedTimeSlot.id
    );
     this.toastMessage = `Your appointment at ${
       new Date(this.selectedTimeSlot.start).toLocaleString('en-US', {
         weekday: 'long',
         year: 'numeric',
         month: 'long',
         day: 'numeric',
         hour: '2-digit',
         minute: '2-digit',
         hour12: false,
        })
     } has been successfully booked!`;
    this.showToast = true;
     
       
    }catch(error){
      let errorMsg = error.response?.status === 409 ? '409 Ooh sorry this booking just became unavilable' : error.message
      alert(errorMsg);
      
      
    }
  },
  //filter the bookings based on the dentist id and booking status and the selected start and end dates
  async getFilterBookings() {
      this.filterBookings = [];
      
      // Filter bookings based on dentist and booking status
        const filteredBookings = this.bookings.filter(booking => {
        const dentistMatch = booking.dentistId === this.dentistId;
        const availableStatus = booking.isBooked === false;
        const bookingStart = new Date(booking.startTime);
        const date = new Date();
        const withinDateRange = 
          (!this.startDate || bookingStart >= new Date(this.startDate)) &&
          (!this.endDate || bookingStart <= new Date(this.endDate)) &&
          (bookingStart >= date);

        return dentistMatch && withinDateRange && availableStatus;
      });
       
        
        this.filterBookings = filteredBookings.map(booking => ({
          title: 'time-slot',
          id: booking._id,
          start: new Date(booking.startTime),
          end: new Date(booking.endTime),
          class: 'available'
        }))
      },

  }
}
    


</script>

<style>
.available {
  background-color: #4fff8779;
  border-block-color: #2a352d;
}
.vuecal__event {cursor: pointer;}


  


</style>