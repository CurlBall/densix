<template>
    <div>
      <h2>Create User</h2>
        <form class="needs-validation" novalidate @submit.prevent="onSubmit">
            <div class="d-flex form-row">
              <div class="col-md-6 mb-3">
                <label for="fName">First name</label>
                <input type="text" class="form-control" id="fName" v-model="fName" :class="{ 'is-invalid': fNameError }">
                <div class="invalid-feedback">
                  {{ fNameError || 'Please enter your first name.' }}
                </div>
              </div>
              <div class="col-md-6 mb-3">
                <label for="lName">Last name</label>
                <input type="text" class="form-control" id="lName" v-model="lName" :class="{ 'is-invalid': lNameError }">
                <div class="invalid-feedback">
                  {{ lNameError || 'Please enter your last name.' }}
                </div>
              </div>
            </div>
            <div class="d-flex form-row"> 
              <div class="col-md-6 mb-3">  
                <label for="ssn">Social security number</label>
                <input type="text" class="form-control" id="ssn" v-model="ssn" :class="{ 'is-invalid': ssnError }">
                <div class="invalid-feedback">
                  {{ ssnError || 'Please enter your social security number.' }}
                </div>
              </div>
              <div class="col-md-6 mb-3">
                <label for="address">Address</label>
                <input type="text" class="form-control" id="address" v-model="address" :class="{ 'is-invalid': addressError }">
                <div class="invalid-feedback">
                  {{ addressError || 'Please provide a street address.' }}
                </div>
              </div>
            </div>
            <div class="d-flex form-row"> 
              <div class="col-md-6 mb-3">  
                <label for="zipCode">Zip code</label>
                <input type="number" class="form-control" id="zipCode" v-model="zipCode" :class="{ 'is-invalid': zipCodeError }">
                <div class="invalid-feedback">
                  {{ zipCodeError || 'Please provide a zip code.' }}
                </div>
              </div>
              <div class="col-md-6 mb-3">  
                <label for="city">City</label>
                <input type="text" class="form-control" id="city" v-model="city" :class="{ 'is-invalid': cityError }">
                <div class="invalid-feedback">
                  {{ cityError || 'Please provide a valid city.' }}
                </div>
              </div>
            </div>
            <div class="d-flex form-row"> 
              <div class="col-md-6 mb-3">
                <label for="Phone">Phone</label>
                <input type="tel" class="form-control" id="phone" v-model="phone" :class="{ 'is-invalid': phoneError }">
                <div class="invalid-feedback">
                  {{ phoneError || 'Please provide your phone number.' }}
                </div>
              </div>
              <div class="col-md-6 mb-3">  
              <label for="email">Email</label>
                <input type="email" class="form-control" id="email" v-model="email" :class="{ 'is-invalid': emailError }">
                <div class="invalid-feedback">
                  {{ emailError || 'Please provide a valid email address.' }}
                </div>
              </div>
            </div>
            <div class="d-flex form-row"> 
              <div class="col-md-6 mb-3"> 
                <label for="password">Password</label>
                <input type="password" class="form-control" id="password" v-model="password" :class="{ 'is-invalid': passwordError }">
                <div class="invalid-feedback">
                  {{ passwordError || 'Please provide a valid password.' }}
                </div>
              </div>
              <div class="col-md-6 mb-3"> 
                <label for="password">Confirm Password</label>
                <input type="password" class="form-control" id="password" v-model="newPassword" :class="{ 'is-invalid': confirmError }">
                <div class="invalid-feedback">
                  {{ confirmError || 'Password does not match.' }}
                </div>
              </div>    
            </div>
            <div class="d-flex justify-content-around row">
              <div class="col-md-1 mb-1">
                <button class="btn btn-primary" type="submit">Submit</button>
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

  (function() {
    'use strict';
    window.addEventListener('load', function() {
      // Fetch all the forms we want to apply custom Bootstrap validation styles to
      var forms = document.getElementsByClassName('needs-validation');
      // Loop over them and prevent submission
      var validation = Array.prototype.filter.call(forms, function(form) {
        form.addEventListener('submit', function(event) {
          if (form.checkValidity() === false) {
            event.preventDefault();
            event.stopPropagation();
          }
          form.classList.add('was-validated');
        }, false);
      });
    }, false);
  })();

  export default {
    name: 'createUser',
    data() {
      return {
        fName: '',
        lName: '',
        ssn: '',
        address: '',
        zipCode: '',
        city: '',
        phone: '',
        email: '',
        password: '',
        newPassword: '',

        fNameError: '',
        lNameError: '',
        ssnError: '',
        addressError: '',
        zipCodeError: '',
        cityError: '',
        phoneError: '',
        emailError: '',
        passwordError: '',
        confirmError: '',

        message: '',
      }
    },
    methods: {
      validateForm() {
        this.fNameError = /^[A-Za-z]+$/.test(this.fName) ? '' : 'Invalid first name.';  // Must be alphabetical characters
        this.lNameError = /^[A-Za-z]+$/.test(this.lName) ? '' : 'Invalid last name.';   // Must be alphabetical characters
        this.ssnError = /^\d{12}$/.test(this.ssn) ? '' : 'Must be formatted YYYYMMDDXXXX.';  // Must be 12 digits without space or hyphen
        this.addressError = /^[A-Za-z0-9\s,.'-]+$/.test(this.address) ? '' : 'Invalid address.'; // Must be alphabtical characters, can also be digits
        this.zipCodeError = /^\d{3}\s?\d{2}$/.test(this.zipCode) ? '' : 'Invalid zip code.'; // Must be in the format 12345 or 123 45
        this.cityError = /^[A-Za-z]+$/.test(this.city) ? '' : 'City cannot be empty.'; // Must be alphabetical characters
        this.phoneError = /^07\d{8}$/.test(this.phone) ? '' : 'Phone number must be 10 digits.'; // Must be in the format 07xxxxxxxx
        this.emailError = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email) ? '' : 'Invalid email address.'; // Must be in the format <character(s)><@><character(s)><dot><character(s)>
        this.passwordError = this.password.length >= 8 ? '' : 'Password must be at least 8 characters long.'; // Maybe we can require a digit and special character, enough to enter 8 digits for now
        this.confirmError =  this.newPassword == this.password ? '' : 'Password does not match' // Checks if password matches
      },
      onSubmit() {
        this.validateForm()
        if (!this.fNameError && !this.lNameError && !this.ssnError && !this.zipCodeError &&
            !this.cityError && !this.phoneError && !this.emailError && !this.passwordError) {
          // All fields are validated, safe to submit form and create user
          this.message = 'Creating user...';
          Api.post(`v1/patient/new`, {
            patient: {
              fName: this.fName,
              lName: this.lName,
              ssn: this.ssn,
              address: this.address,
              zipCode: this.zipCode,
              city: this.city,
              phone: this.phone,
              email: this.email,
              password: this.password
            }
          }).then(response => {
            console.log(response)
            this.$emit('closeModal')
            this.message = 'User created!'
          }).catch(error => {
            console.log(error)
            this.message = 'Failed to create user!'
          })
        }
      }
    }
  }
</script>

<style scoped>

</style>