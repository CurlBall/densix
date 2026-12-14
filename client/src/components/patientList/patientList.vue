<template>
 <div id="accordion">
    <div class="card">
      <div class="card-header" id="headingUpcoming">
        <h5 class="mb-0">
          <button class="btn" data-bs-toggle="collapse" data-bs-target="#collapseOne" aria-expanded="true" aria-controls="collapseOne">
            Upcoming Appointments
          </button>
        </h5>
      </div>
      <div id="collapseOne" class="collapse show" aria-labelledby="headingUpcoming" data-bs-parent="#accordion">
        <div class="card-body" v-if="upcomingAppointments.length > 0">
          <div v-for="element in combinedData" v-bind:key="element.appointment._id">
            <h5> Dentist: {{ element.dentist.fName }} {{ element.dentist.lName }} </h5>
            <h5> Address: {{ element.dentist.street }} {{ element.dentist.houseNumber }}, {{ element.dentist.postcode }}</h5>
            <h5> Date: {{element.appointment.startTime.slice(0,10)}}</h5>
            <h5>Start Time: {{element.appointment.startTime.slice(11,16)}}</h5>
            <h5>End Time: {{element.appointment.endTime.slice(11,16)}}</h5>
            <button class="btn btn-danger" v-on:click="cancelBooking(element.appointment._id)">Cancel Booking</button>
            <p> </p>
          </div>
        </div>
        <div class="card-body" v-else>
            <p>No Upcoming Appointments</p>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header" id="headingPrevious">
        <h5 class="mb-0">
          <button
            class="btn"
            data-bs-toggle="collapse"
            data-bs-target="#collapseTwo"
            aria-expanded="false"
            aria-controls="collapseTwo"
          >
            Previous Appointments
          </button>
        </h5>
      </div>
      <div
        id="collapseTwo"
        class="collapse"
        aria-labelledby="headingPrevious"
        data-bs-parent="#accordion"
      >
        <div class="card-body" v-if="previousAppointments.length > 0">
          <div v-for="element in previousAppointments" :key="element">
            <h5>Dentist: {{element.dentist}}</h5>
            <h5> Date: {{element.startTime.slice(0,10)}}</h5>
            <h5>Start Time: {{element.endTime.slice(11,16)}}</h5>
            <h5>End Time: {{element.endTime.slice(11,16)}}</h5>
          </div>
        </div>
        <div class="card-body" v-else>
            <p>No Previous Appointments</p>
        </div>
      </div>
    </div>
    <b-toast
      v-model="showToast"
      :auto-hide-delay="3000"
      variant="danger"
      title="Booking Cancelled">
      {{ toastMessage }}
    </b-toast>
  </div>
</template>

<script>
import { Api } from '../../Api'

export default{
    name: 'PatientList',
    mounted() {
        this.showUpcomingAppointments()
    },
    data(){
        return{
            userID: localStorage.getItem('userID'),
            previousAppointments:[],
            upcomingAppointments:[],
            deleteStatus:'',
            dentists:[],
            combinedData:[],
            showToast:false,
            toastMessage:'',
        }
    },
    methods:{
        async showPreviousAppointments() {
            this.previousAppointments=[];
            this.upcomingAppointments=[];
            const response = await Api.get(`v1/booking/patienthistory/${this.userID}`)
            this.previousAppointments = response.data.data
        },
        async showUpcomingAppointments(){
            this.previousAppointments=[];
            this.upcomingAppointments=[];
            const response = await Api.get(`v1/booking/patientbookings/${this.userID}`)
            this.upcomingAppointments = response.data.data;
            console.log(this.upcomingAppointments);
            for (const element of this.upcomingAppointments) {
              const secondResponse = await Api.get(`v1/dentist/getone/${element.dentistId}`);
              this.dentists.push(secondResponse.data.data);
            }
            this.combinedData =  this.dentists.map((dentist,index)=>{
              return{
                dentist:dentist,
                appointment: this.upcomingAppointments[index]
              };
            });
        },
        async cancelBooking(bookingID){
            const response = await Api.patch('v1/booking/cancelbooking',{
                "_id":bookingID,
            })
            this.deleteStatus = response.data.data
            if(response.status === 200){
              this.showToast = true;
              this.toastMessage = `Your booking with ID ${bookingID} has been now cancelled!`;
              setInterval(()=>{
                window.location.reload();
              },750);
            }
            else {
              this.toastMessage = `Your booking with ID ${bookingID} has not been cancelled! Please try again!`;
              this.showToast = true;
            }
        },
    }
}
</script>
<style scoped>
.btn{
  font-weight: 500;
  font-size: large;
}
</style>