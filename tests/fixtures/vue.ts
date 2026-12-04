import { createApp, h } from 'vue';
import { createRouter, createWebHashHistory, RouterView } from 'vue-router';
import { createLoadline } from '@shavaizali/top-loader';
import { attachVueRouter } from '@shavaizali/top-loader/vue';
import '@shavaizali/top-loader/styles.css';
import { button, wait } from './helpers';

const Home = { render: () => h('h1', 'Vue home') };
const Destination = { render: () => h('h1', 'Vue destination') };
const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', component: Home },
    { path: '/slow', component: Destination, beforeEnter: () => wait(350) },
    { path: '/blocked', component: Destination, beforeEnter: async () => { await wait(250); return false; } },
    { path: '/broken', component: Destination, beforeEnter: async () => { await wait(250); throw new Error('broken'); } },
  ],
});

const bar = createLoadline();
const detach = attachVueRouter(router, bar);
// Keep the rejection available to the click handler without a default router warning.
router.onError(() => {});
const app = createApp({ render: () => h(RouterView) });
const outlet = document.createElement('div');
document.querySelector('#fixture')?.append(outlet);
app.use(router).mount(outlet);
button('Slow route', () => { void router.push('/slow'); });
button('Cancel route', () => { void router.push('/blocked'); });
button('Error route', () => { void router.push('/broken').catch(() => {}); });
button('Detach router', () => detach());
