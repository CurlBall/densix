import { createRouter, createWebHistory } from 'vue-router'
import { Login, Start  } from '../views/index.js'

const routes = [
    {
        path: '/start',
        name: 'start',
        component: Start,
        meta: { layout: true }
    },
    {
        path: '/',
        name: 'login',
        component: Login,
        meta: { layout: false }
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

export default router