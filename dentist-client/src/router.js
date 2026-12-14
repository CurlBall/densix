
import { createRouter, createWebHistory } from 'vue-router'
import CreateUserPage from './views/CreateUserPage.vue'
import AppointmentsPage from './views/AppointmentsPage.vue'
import ManageSlotsView from './views/ManageSlots.vue'

const routes = [
    {
        path: '/',
        name: 'createUserPage',
        component: CreateUserPage,
        meta: { layout: true }
    },
    {
        path: '/appointments',
        name: 'appointmentsPage',
        component: AppointmentsPage,
        meta: { layout: true }
    },
    {
        path: '/manage-slots',
        name: 'ManageSlotsView',
        component: ManageSlotsView,
        meta: { layout: true }
    },
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

export default router