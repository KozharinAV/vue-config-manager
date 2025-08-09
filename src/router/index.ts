import { createRouter, createWebHistory } from 'vue-router';
import ConfigView from '@/views/ConfigView.vue';

const router = createRouter({
    history: createWebHistory(),
    routes: [
        {
            path: '/',
            redirect: '/config/default'
        },
        {
            path: '/config/:id',
            name: 'config',
            component: ConfigView,
            props: true
        }
    ]
});

export default router;
