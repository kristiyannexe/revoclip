import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
    {
        path: '/',
        name: 'Dashboard',
        component: () => import('../views/Dashboard.vue')
    },
    {
        path: '/editor/:id?',
        name: 'Editor',
        component: () => import('../views/Editor.vue')
    },
    {
        path: '/settings',
        name: 'Settings',
        component: () => import('../views/Settings.vue')
    },
    {
        path: '/premium',
        name: 'Premium',
        component: () => import('../views/Premium.vue')
    }
]

const router = createRouter({
    history: createWebHashHistory(),
    routes
})

export default router
