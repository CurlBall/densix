<template>
  <div>
    <b-navbar class="custom-navbar" toggleable="md">
      <b-navbar-brand id="brand" >Densix</b-navbar-brand>
      <div class="custom-toggler">
        <b-navbar-toggle target="nav-collapse"></b-navbar-toggle>
      </div>
        <b-collapse id="nav-collapse" is-nav>
          <b-navbar-nav class="justify-content-between">
            <b-nav-item><Notifications/></b-nav-item>
            <b-nav-item id="username">{{ this.user.email }}</b-nav-item> 
            <b-nav-item @click="logout" class="p-4 mt-2">Log out</b-nav-item>
          </b-navbar-nav>
        </b-collapse>
      </b-navbar>
    </div>
  </template>
    
<script>
  import { Api } from '../../Api'
  import Notifications from '../notifications/notifications.vue'
    
  export default {
    name: 'navbar',
    help: false,
    components: {
    Notifications
    },
    mounted() {
      this.getUser()
    },
    data() {
      return {
        user: Object
      }
    },
    methods: {
      logout() {
        localStorage.clear()
        this.$router.push('/')
      },
      async getUser () {
        const userID = localStorage.getItem('userID')
        const response = await Api.get(`v1/patient/getpatient/${userID}`)
        this.user = response.data.data
      }
    }
  }   
</script>

<style scoped>
  .custom-navbar {
    background-color: #525947;
}
.nav-btn {
  color: #fff;
  margin: 15px;
}
.custom-navbar .navbar-toggler {
  border-color: #fff;
}
#brand {
  color: #fff;
  font-family: Georgia, 'Times New Roman', Times, serif;
  font-size: 3em;
  background-color: #525947;
  padding: 8px;
  border-radius: 7%;
}
#logout{
  margin-top: 20px;
  margin-left: 900px;
}
#username{
  margin-top: 27px;
}
.navbar{
 --bs-navbar-color: white;
}
@media only screen and (max-width: 768px) {
  .custom-toggler {
    background-color: #fff;
    padding: 2px;
    border-radius: 10px;
  }
}
.b-nav-item{
  margin-left: 5px;
}
</style>
