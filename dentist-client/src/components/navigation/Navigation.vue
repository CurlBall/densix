<template>
    <div>
      <b-navbar class="custom-navbar" toggleable="md" type="dark" variant="dark">
        <div class="custom-toggler">
          <b-navbar-toggle target="nav-collapse"></b-navbar-toggle>
        </div>
        <b-collapse id="nav-collapse" is-nav>
          <b-navbar-nav>
          <b-nav-item href="#"><router-link to="/" id="/" class="btn nav-btn"> <i class="fas fa-create-user"></i>Create User</router-link></b-nav-item>
          </b-navbar-nav>
          <b-navbar-nav>
          <b-nav-item href="#"><router-link to="/appointments" id="/" class="btn nav-btn"> <i class="fas fa-appointments"></i>Appointments</router-link></b-nav-item>
          </b-navbar-nav>
          <b-navbar-nav>
          <b-nav-item href="#"><router-link to="/manage-slots" id="/" class="btn nav-btn"> <i class="fas fa-manage-slots"></i>Manage Slots</router-link></b-nav-item>
          </b-navbar-nav>
        </b-collapse>
      </b-navbar>
    </div>
    </template>
    
    <script>
    export default {
      name: 'nav-bar',
      help: false,
      methods: {
      }
    }
    
    </script>
    
    <style scoped>
    .custom-navbar {
      background-color:#2A2729;
    }
    .nav-btn {
      color: #fff;
      margin: 15px;
    }
    .custom-navbar .navbar-toggler {
      border-color: #fff;
    }
    @media only screen and (max-width: 768px) {
      .custom-toggler {
        background-color: #fff;
        padding: 2px;
        border-radius: 10px;
      }
    }
    </style>
    