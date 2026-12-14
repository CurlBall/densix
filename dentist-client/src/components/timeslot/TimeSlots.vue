<template>
  <div>
    <h3>Add available time slot</h3>
    <div class="row">
      <div class="col-md-3 mb-3">
        <label for="dentist">Dentist</label>
        <input type="text" class="form-control" id="dentist" v-model="dentistInput" placeholder="Enter dentist ID">
      </div>
      <div class="col-md-2 mb-1">
        <br>
        <button class="btn btn-dark" @click="getDentist">Find dentist</button>
      </div>
      <div class="col-md-3 mb-3" v-if="this.dentist" style="margin-top:auto;">
      <h6>Dentist: Dr. {{ dentist.fName }} {{ dentist.lName }}</h6>
      </div>
    </div>
    <div class="row">
      <div class="col-md-3 mb-3">
        <label for="date">Date</label>
        <input type="date" class="form-control" id="date" v-model="date" :min="min">
      </div>
      <div class="col-md-3 mb-3">
        <label for="startTime">Start Time</label>
        <input type="time" class="form-control" id="startTime" v-model="startTime">
      </div>
      <div class="col-md-3 mb-3">
        <div class="form-group">
          <label for="numOfSlotsSelect">Number of 30 min slots</label>
          <select class="form-control" id="numOfSlotsSelect" v-model="numOfSlots" @change="checkEndtime">
            <option>1</option>
            <option>2</option>
            <option>3</option>
            <option>4</option>
            <option>5</option>
            <option>6</option>
          </select>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="col-md-2 mb-1">
        <br>
        <button class="btn btn-dark" @click="checkEndtime">Calculate End Time</button>
      </div>
    </div> 
    <div class="row">
      <div class="col-md-1 mb-3"></div>
      <div class="col-md-11 mb-3" v-if="this.startDateTime !== '' && this.numOfSlots !== ''">
        You are about to add:<br> 
        <span class="bold">Number of slots:</span> {{ numOfSlots }} <br> 
        <span class="bold">From:</span> {{ startTime }}<br> 
        <span class="bold">To:</span> {{ endTime }}<br>
        <span class="bold">On:</span> {{ date }}<br>
        If this seems correct, please click 'Submit'.
        <br>
        <button class="btn btn-dark" @click="bookATimeSlot">Submit</button>
      </div>
    </div>
    <div class="row">
      <div class="col-md-3 mb-3">
        {{ message }}
      </div>
    </div>  
  </div>
</template>

<script>
import { Api } from '../../Api';

export default{
  mounted(){
    this.getTodaysDate()
    const dentistID = localStorage.getItem('dentistID')
    if(dentistID) {
      this.dentistInput = dentistID
      this.getDentist()
    }
  },
  data(){
    return{
      dentistInput:'',
      dentistID: '',
      dentist: Object,
      date: '',
      startTime:'',
      startDateTime: '',
      numOfSlots: '',
      endTime:'',
      message:'',
      min: ''
    }
    
  },
  methods:{
    async getDentist(){
      this.dentistInput = this.dentistInput.trim()
      try{
        const dentist = await Api.get(`/v1/dentist/getone/${this.dentistInput}`) 
        this.dentist = dentist.data.data
        try {
          this.dentistID = dentist.data.data._id
          localStorage.setItem('dentistID', this.dentistID)
        }
        catch(e) {
          console.error('Unable to parse dentist response object')
          console.warn(e)
        }
      }
      catch(error){
        if (error.response) {
          this.message = `Error: ${error.response.data.message || 'Unable to find dentist.'}`
          this.dentistInput = ''
        }
      }
    },
    getTodaysDate(){
      this.min = new Date().toISOString().slice(0, 10)
    },
    async bookATimeSlot(){
        try{
          this.checkEndtime()
          const booking = await Api.post('/v1/booking/new',{
            "dentistId": this.dentistInput,
            "startTime": this.startDateTime,
            "numOfSlots": this.numOfSlots
        })
        this.message = booking.data.message
        }
      catch(error){
        if (error.response) {
          this.message = `Error: ${error.response.data.message || 'Unable to book.'}`
        }
      }
    },
    checkEndtime() {
      this.startDateTime = new Date(this.date + ' ' + this.startTime).getTime() // Convert to timestamp (UTC)
      const endDateTime = this.startDateTime + this.numOfSlots * 30 * 60 * 1000 // Calculate endtime
      this.endTime = new Date(endDateTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) // Convert from timestamp to Date and format time for display
    }
  }
}
</script>

<style>
.bold {
  font-weight: bold;
}
</style>
  