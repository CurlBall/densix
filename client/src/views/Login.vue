<script setup>
    import CreateUser from '../components/createUser/CreateUser.vue';
</script>
<script>
import loginService from '../services/login'
export default {
    data() {
        return {
            form: {
                email: '',
                password: ''
            },

            ErrorData: false,
            errorMessage: ''
        }
    },
    methods: {
        async loginSubmit(event) {
            event.preventDefault()
            const response = await loginService.loginFunction(
                this.form.email,
                this.form.password
            )
            if(response.status === 404) {
                this.form.email = ''
                this.form.password = ''
            } else {
                console.log(response)
                localStorage.setItem('userID', response.userID)
                this.$router.replace('/start')
            }
        },
        closeModal() {
            this.$emit('closeModal')
        }
    }
}
</script>

<template>
    <div class="vh-100 d-flex flex-column justify-content-center align-items-center main-container">
        <h1 class="fw-bold mb-0">Densix</h1>
        <div class="p-5 rounded-4 inner-container">
            <b-form @submit.prevent="loginSubmit" class="login-form">
                <h3 class="py-3 text-center">Login</h3>
                <div v-if="ErrorData">
                    <p>{{ errorMessage }}</p>
                </div>
                <div class="my-2">
                    <div class="label-input">
                        <label for="email">Email</label>
                        <b-form-input
                            id="email"
                            type="email"
                            v-model="form.email"
                            required
                        ></b-form-input>
                    </div>

                    <div class="label-input">
                        <label for="password">Password</label>
                        <b-form-input
                            id="password"
                            type="password"
                            v-model="form.password"
                            required
                        ></b-form-input>
                    </div>
                </div>
                <div class="d-flex justify-content-around">
                    <button type="submit" class="btn btn-dark sign-up">Log In</button>
                    <button class="btn btn-dark sign-up" v-b-modal.registerModal>Register</button>

                    <b-modal id="registerModal" hide-footer>
                        <b-form>
                            <div v-if="ErrorData">
                                <p>{{ errorMessage }}</p>
                            </div>
                            <CreateUser @exit="closeModal"/>
                        </b-form>
                    </b-modal>
                </div>
            </b-form>
        </div>
    </div>
</template>

<style>
.main-container {
    background-color: #dde4e5;
}
@media (min-width: 768px) {
    .inner-container {
        color: black;
        background-color: #525947;
        width: 100%;
        max-width: 600px;
        min-height: 350px;
    }
}
.inner-container {
    color: black;
    background-color: #525947;
}
.inner-container label {
    font-weight: bold;
}

.inner-container input {
  font-size: 0.9rem;
  padding: 0.5rem;
}

.label-input {
  padding-bottom: 0.7rem;
}

.sign-up {
    width: 80px;
}

#registerModal .modal-footer {
    display: none !important;
}

@media (max-width: 768px) {
    .inner-container {
        width: 90%;
        padding: 15px;
    }
}

@media (max-width: 576px) {
    .inner-container {
        width: 95%;
        padding: 10px;
    }
}

</style>