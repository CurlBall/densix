<template>
  <div>
    <h2>Create User</h2>
    <form class="needs-validation" novalidate @submit.prevent>
      <div class="form-row">
        <div class="col-md-4 mb-3">
          <label for="fName">First name</label>
          <input type="text" class="form-control" id="fName" v-model="fName" :class="{ 'is-invalid': fNameError }">
          <div class="invalid-feedback">
            {{ fNameError || 'Please enter your first name.' }}
          </div>
        </div>
        <div class="col-md-4 mb-3">
          <label for="lName">Last name</label>
          <input type="text" class="form-control" id="lName" v-model="lName" :class="{ 'is-invalid': lNameError }">
          <div class="invalid-feedback"> 
            {{ lNameError || 'Please enter your last name.' }}
          </div>
        </div>
        <div class="col-md-4 mb-3">
          <label for="clinic">Clinic name <span class="cursive">(optional)</span></label>
          <input type="text" class="form-control" id="clinic" v-model="clinic">
        </div>
      </div>
      <div class="form-row">
        <div class="col-md-4 mb-3">
          <label for="email">Email</label>
          <input type="email" class="form-control" id="email" v-model="email" :class="{ 'is-invalid': emailError }">
          <div class="invalid-feedback">
            {{ emailError || 'Please provide a valid email address.' }}
          </div>
        </div>
        <div class="col-md-4 mb-3">
          <label for="password">Password</label>
          <input type="password" class="form-control" id="password" v-model="password" :class="{ 'is-invalid': passwordError }">
          <div class="invalid-feedback"> 
            {{ passwordError || 'Please provide a valid password.' }}
          </div> 
        </div>
        <div class="col-md-4 mb-3">
          <label for="address">Address</label>
          <input type="text" class="form-control" id="address" v-model="addressInput" placeholder="Gatan 1, 123 45 Staden">
        </div>
      </div>
      <div class="row">
        <div class="col-md-2 mb-1">
          <br>
          <button class="btn btn-dark" @click="geocodeAddress">Validate address</button>
        </div>
        <div class="col-md-6 mb-3">    
        </div>
        <div class="col-md-4 mb-3">
          <div class="status">
            <span id="status"></span>
          </div>
        </div>
      </div>
      <div class="row">
        <div class="col-md-2 mb-1">
          <br>
          <button class="btn btn-primary" v-if="this.lat !== '' && this.long !== ''" @click="onSubmit">Submit</button> 
        </div>
        <div class="col-md-3 mb-3">
          {{ message }}
        </div>
      </div>
    </form>
  </div>
</template>

<script>
import { Api } from '../../Api';

export default {
  name: 'createUser',
  data() {
    return {
      myAPIKey: import.meta.env.VITE_GEOCODING_API_KEY,
      fName: '',
      lName: '',
      email: '',
      clinic: '',
      addressInput: '',
      street: '',
      houseNumber: '',
      postcode: '',
      city: '',
      lat: '',
      long: '',
      password: '',

      fNameError: '',
      lNameError: '',
      emailError: '',
      streetError: '',
      houseNumberError: '',
      postcodeError: '',
      cityError: '',
      passwordError: '',

      message: ''
    }
  },
  methods: {

    function() {
        'use strict';
        window.addEventListener('load', function() {
          // Fetch all the forms we want to apply custom Bootstrap validation styles to
          var forms = document.getElementsByClassName('needs-validation');
          // Loop over them and prevent submission
          Array.prototype.filter.call(forms, function(form) {
            form.addEventListener('submit', function(event) {
              if (form.checkValidity() === false) {
                event.preventDefault();
                event.stopPropagation();
              }
              form.classList.add('was-validated');
            }, false);
          });
        }, false);
      },

    geocodeAddress() {
      const address = this.addressInput;
      console.log(address);
      if (!address || address.length < 3) {
        console.log("The address string is too short. Enter at least three symbols");
        return;
      }

      const geocodingUrl = `https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(address)}&apiKey=${this.myAPIKey}`;

      // call Geocoding API - https://www.geoapify.com/geocoding-api/
      fetch(geocodingUrl).then(result => result.json())
      .then(featureCollection => {
        if (featureCollection.features.length === 0) {
          document.getElementById("status").textContent = "The address is not found";
          return;
        }

        const foundAddress = featureCollection.features[0];

        this.street = foundAddress.properties.street || '';
        this.houseNumber = foundAddress.properties.housenumber || '';
        this.postcode = foundAddress.properties.postcode || '';
        this.city = foundAddress.properties.city || '';
        this.lat = foundAddress.properties.lat || '';
        this.long = foundAddress.properties.lon || '';
        document.getElementById("status").textContent = `Found address: ${foundAddress.properties.formatted}`;
        console.log("Lat: " + this.lat);
        console.log("Long: " + this.long);
      });
    },
    validateForm() {
        this.fNameError = /^[A-Za-z]+$/.test(this.fName) ? '' : 'Invalid first name.';  // Must be alphabetical characters
        this.lNameError = /^[A-Za-z]+$/.test(this.lName) ? '' : 'Invalid last name.';   // Must be alphabetical characters
        this.emailError = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email) ? '' : 'Invalid email address.'; // Must be in the format <character(s)><@><character(s)><dot><character(s)>
        this.passwordError = this.password.length >= 8 ? '' : 'Password must be at least 8 characters long.'; // Maybe we can require a digit and special character, enough to enter 8 digits for now
      },
    onSubmit() {
        this.validateForm();
        console.log("fName:", this.fName, "Error:", this.fNameError);
        console.log("lName:", this.lName, "Error:", this.lNameError);
        console.log("email:", this.email, "Error:", this.emailError);
        console.log("password:", this.password, "Error:", this.passwordError);
        console.log("Lat:", this.lat, "Long:", this.long);
        if (!this.fNameError && !this.lNameError && !this.emailError && !this.passwordError) {
          // All input fields are validated and a location has been found. Safe to create user.
          this.message = 'Creating user...';
          Api.post(`v1/dentist/new`, {
            dentist: {
              fName: this.fName,
              lName: this.lName,
              email: this.email,
              clinic: this.clinic, 
              street: this.street,
              houseNumber: this.houseNumber,
              postcode: this.postcode,
              city: this.city,
              location: {
                coordinates: [this.lat, this.long]
              },
              password: this.password
            }
          }).then(response => {
            console.log(response);
            this.message = 'User created!';
            this.fName = '';
            this.lName = '';
            this.email = '';
            this.clinic = '';
            this.addressInput = '';
            this.street = '';
            this.houseNumber = '';
            this.postcode = '';
            this.city = '';
            this.lat = '';
            this.long = '';
            this.password = '';
          }).catch(error => {
            console.log(error);
            this.message = 'Failed to create user!';
          })
        }
      }  
  }
}
</script>

<style>
.cursive {
  font-style: italic;
}

</style>