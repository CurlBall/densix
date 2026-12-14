<template>
    <div>
        <button class="btn" v-on:click="retrivebookedSlots()" style="margin: 5px;"> Patient Bookings</button>
        <button class="btn" v-on:click="getAllAvailableSlots()" style="margin: 5px;"> Available Slots </button>
        <button class="btn" v-on:click="bookingHistory()" style="margin: 5px;"> Booking History</button>
        <button class="btn" style="margin: 5px;" v-on:click="emptyAllArrays(),calenderShow = true"> Calender </button> <br>
       
        <input type="date" v-show="calenderShow" v-bind:min=this.currentDate v-model="startTime" style="margin: 10px;">
        <input type="date" v-show="calenderShow" v-model="endTime"> <br>
        <button v-on:click="getRangeOfBookings()" v-show="calenderShow" style="margin: 10px;"> send </button>

        <div class="list-group" v-for="element in range" v-show="calenderShow" v-bind:key="element._id">
            <a href="#" class="list-group-item">
                <h5> Date: {{ element.startTime.slice(0,10) }} </h5>
                <h5> From: {{ element.startTime.slice(11,16) }} </h5>
                <h5> To: {{ element.endTime.slice(11,16) }}</h5>
                <h5> Booking status: {{ element.isBooked ? "Booked" : "Available"}} </h5>
            </a>
        </div>

        <input type="search" name="searchInput" v-model="patientSearch" placeholder="Enter patient name" v-show="exposed">
        <button v-bind:key="patientSearch" v-on:click="filteredPatients()" v-show="exposed"> Search </button>

        <div class="list-group"  v-for="element in patientSearchArray" v-bind:key="element._id">
            <a href="#" class="list-group-item">
                <h5> Patient: {{ element.patient }}</h5>
                <h5> Dentist: {{ element.dentist }}</h5>
                <h5> Date: {{ element.startTime.slice(0,10) }} </h5>
                <h5> From: {{ element.startTime.slice(11,16) }} </h5>
                <h5> To: {{ element.endTime.slice(11,16) }}</h5>
            </a>
        </div>  

        <div class="list-group" v-for="element in historyArray" v-bind:key="element.histories._id">
            <a href="#" class="list-group-item">
                <h5> Patient: {{ element.patientHistory.fName }} {{ element.patientHistory.lName }}</h5>
                <h5> Date: {{ element.histories.startTime.slice(0,10) }} </h5>
                <h5> From: {{ element.histories.startTime.slice(11,16) }} </h5>
                <h5> To: {{ element.histories.endTime.slice(11,16) }}</h5>
            </a>
        </div>  

        <div class="list-group" v-for="booking in patientMap" v-bind:key="booking.bookedSlots._id">
            <a href="#" class="list-group-item">    
                <h5>Patient:{{ booking.patient.fName}} {{ booking.patient.lName }}</h5>
                <h5>Date: {{ booking.bookedSlots.startTime.slice(0,10) }}</h5>
                <h5>From: {{ booking.bookedSlots.startTime.slice(11,16) }}</h5>
                <h5>To: {{ booking.bookedSlots.endTime.slice(11,16) }}</h5>
                <button class="btn btn-secondary" v-on:click="cancelBooking(booking.bookedSlots._id)"> Cancel booking</button>
                <button class="btn btn-danger" v-on:click="deleteBooking(booking.bookedSlots._id)" style=" margin: 10px;"> Delete booking</button>
            </a>
        </div>

        <div class="list-group" v-for="slots in availableSlots" v-bind:key="slots._id">
            <a href="#" class="list-group-item">
                <h5>Date: {{ slots.startTime.slice(0,10) }}</h5>
                <h5>From: {{ slots.startTime.slice(11,16) }}</h5>
                <h5>To: {{ slots.endTime.slice(11,16) }}</h5>
                <h5>Status: Available</h5>
            </a>
        </div>
    </div>
</template>

<script>
import { Api } from '../../Api';

export default{
    mounted() {
        const dentistID = localStorage.getItem('dentistID')
        if(dentistID) {
            this.dentistID = dentistID
            console.log(this.dentistID)
        }
        
        //this.bookingHistory();
        
    },
    data(){
        return{
            
            //Arrays to save data from backend
            allBookedSlots: [],
            availableSlots:[],
            patientSearchArray:[],
            history:[],
            range:[],
            patients:[],
            patientMap:[],
            patientNames:[],
            historyArray:[],
            patientObject:[],
            filteredArray:[],

            //Visibilities
            exposed:false,
            calenderShow: false,

            //Booking model attributes
            startTime:'',
            endTime:'',
            isBooked:false,

            //Others
            patientSearch:'',
            message:'',
            bookingStatus:'',
            currentDate: new Date().toISOString().slice(0,10)
        }
    },
    methods:{
        //Get all booking where isBooked:true for a specific dentistId
        async retrivebookedSlots(){
            this.availableSlots=[];
            this.patientSearchArray=[];
            this.allBookedSlots=[];
            this.history=[];
            this.exposed = false;
            this.calenderShow= false;
            this.patients=[];
            this.historyArray=[];
            try {
                const response = await Api.get(`v1/booking/bookedtimeslots/${this.dentistID}`);
                this.allBookedSlots = response.data.data;
                console.log('All bookedslot array is:')
                console.log(this.allBookedSlots);
                for (const eachBooking of this.allBookedSlots) {
                    const secondResponse = await Api.get(`v1/patient/getpatient/${eachBooking.patientId}`);
                    console.log('The paient added to bookedSlot is:')
                    console.log(secondResponse.data.data);
                    this.patients.push(secondResponse.data.data);
                }
                this.patientMap = this.patients.map((patient,index)=>{
                        return{
                            patient:patient,
                            bookedSlots: this.allBookedSlots[index]
                        };
                    });
                    console.log('PatientMap is:');
                    console.log(this.patientMap);
            } 
            catch (error) {
                console.log(error)
                this.message = 'failed to get bookings'
            }
        },
        //Cancel the selected bookingslot
        async cancelBooking(bookingId){
            try {
                const response = await Api.patch('v1/booking/cancelbooking',{
                "isBooked":this.isBooked,
                "_id":bookingId
                });
                const changeBooking = response.data.data;
                console.log(changeBooking.status)
                if(changeBooking.status === 200){
                    alert('Booking updated!')
                } 
                window.location.reload();
            } 
            catch (error) {
                console.log(error)
                this.message = 'Booking not canceled! Try again!'
            }
        },
        async bookingHistory(){
            this.patientMap = [];
            this.allBookedSlots=[];
            this.availableSlots=[];
            this.patientSearchArray=[];
            this.history=[];
            this.exposed = false;
            this.calenderShow= false;
            this.patients=[];
            this.patientObject = [];
            this.filteredArray = [];
            
            try {
                const response = await Api.get(`v1/booking/bookinghistory/${this.dentistID}`);
                console.log(response)
                this.history = response.data.data;
                for(const elementOne of this.history){
                    if(elementOne.patientId){
                        this.filteredArray.push(elementOne);
                    }
                }
                this.historyArray=[];
                for (const element of this.history) {
                    if(element.patientId !== null){
                        const secondResponse = await Api.get(`v1/patient/getpatient/${element.patientId}`);
                        this.patientObject.push(secondResponse.data.data);
                        console.log('patientdID is:');
                        console.log(this.patientObject);
                }
            }
                this.historyArray = this.patientObject.map((patientHistory,index)=>{
                    if(this.patientObject.patientId !== null){
                        return{
                            patientHistory:patientHistory,
                            histories: this.filteredArray[index]
                        };  
                    }
                });
                    console.log('The history array is:');
                    console.log(this.historyArray);
            } 
            catch (error) {
                console.log(error)
                this.message = 'No history of bookings!'
            }
      
        },
        async getAllAvailableSlots(){
            this.historyArray=[];
            this.patientMap = [];
            this.allBookedSlots=[];
            this.patientSearchArray=[];
            this.history=[];
            this.exposed = false;
            this.calenderShow= false;
            try {
                const response = await Api.get(`v1/booking/availableslots/${this.dentistID}`)
                this.availableSlots = response.data.data;      
            } 
            catch (error) {
                this.message = error.message;
            }
        },
        async filteredPatients(){
            for (const element of history) {
                if(element.patient === this.patientSearch){
                this.patientSearchArray.push(element);
                }
            }
        },
        async deleteBooking(bookingId){
            try {
                console.log(`booking ID to be requested is: ${bookingId}`)
                const response = await Api.delete(`v1/booking/removebooking/${bookingId}`);
                if(response.status === 200){
                    alert("Booking deleted!");
                } 
                else if(response.status === 404){
                    alert("Booking doesn't exist!");
                }
                window.location.reload();
            } 
            catch (error) {
                console.log(error)
                this.message = 'holaaaa';
            }
        },
        async getRangeOfBookings(){
            this.historyArray=[];
            this.patientMap = [];
            this.allBookedSlots=[];
            this.availableSlots=[];
            this.patientSearchArray=[];
            this.history=[];
            this.range=[];
            this.calenderShow= true;
            this.exposed = false;
            this.patients = [];
            

            try {
                const response = await Api.get(`v1/booking/rangebooking/${this.dentistID}/dates?startTime=${this.startTime}&endTime=${this.endTime}`)
                this.range = response.data.data;
                console.log('the range is:');
                console.log(this.range);
                } 
                catch (error) {
                console.log(error)
                this.message="range not retrieved"
            }
        },
        emptyAllArrays(){
            this.historyArray=[];
            this.patientNames = [];
            this.patientMap = [];
            this.allBookedSlots=[];
            this.availableSlots=[];
            this.patientSearchArray=[];
            this.history=[];
            this.range=[];
        },
    }
}
</script>