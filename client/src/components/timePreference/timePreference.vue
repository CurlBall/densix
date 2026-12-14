<template>
  <div>
    <p><b>When would you like to go to the dentist?</b></p>
    <form>
      <div class="container">
        <div class="row">
          <div class="col-12 col-md-6 mb-3">
            <label for="startDate">Earliest Date</label>
            <input type="datetime-local" class="form-control" id="startDate" v-model="selectedStartDate" :min="today">
          </div>
          <div class="col-12 col-md-6 mb-3">
            <label for="endDate">Latest Date</label>
            <input type="datetime-local" class="form-control" id="endDate" v-model="selectedEndDate" :min="selectedStartDate">
          </div>
        </div>
        <div class="row">
          <div class="col-12 mb-3">
            <button class="btn btn-dark" type="submit" :disabled="this.buttonDisabled" @click="updatePrefs">{{ this.buttonText }}</button>
          </div>
        </div>
      </div>
    </form>
  </div>
</template>

<script>
import { Api } from '../../Api'
export default {
  name: 'timePreference',
  mounted() {
    this.todaysDate()
    try {
      this.userID = localStorage.getItem('userID')
    } catch(e) {
      console.log(e)
    }
  },
  data() {
    return {
      userID: '',
      buttonText: 'Notify me!',
      buttonDisabled: false,
      today: '',
      selectedStartDate: '',
      selectedEndDate: ''
    }
  },
  watch: {
    selectedStartDate: function () {
      this.$emit('selectedStartDate', this.selectedStartDate)
    },
    selectedEndDate: function () {
      this.$emit('selectedEndDate', this.selectedEndDate)
    }
  },

  methods: {
    todaysDate() {
      this.today = new Date().toISOString().slice(0, 16)
    },

    updatePrefs() {
      console.log('Prefs:')
      console.log('Start: ' + this.selectedStartDate)
      console.log('End: ' + this.selectedEndDate)
      this.buttonDisabled = true

      if(!(this.selectedStartDate && this.selectedEndDate)) {
        this.buttonText = "Please select dates!"
        setTimeout(() => {
          this.buttonText = 'Notify me!'
          this.buttonDisabled = false
        }, 4000)
      } else {
        Api.put(`v1/patient/editPrefs/${this.userID}`, {
          startTime: this.selectedStartDate,
          endTime: this.selectedEndDate
        }).then(response => {
          this.buttonText = 'Saved!'
        }).catch(err => {
          this.buttonText = 'Error! Try again later!'
        }).finally(() => {
          setTimeout(() => {
            this.buttonText = 'Notify me!'
            this.buttonDisabled = false
          }, 4000)
        })
      }

    }
  }
}

</script>

<style>


</style>