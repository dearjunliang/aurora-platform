import { createApp } from 'vue';
import { AuroraUi } from '@aurora/ui';
import '@aurora/ui/style.css';
import 'element-plus/dist/index.css';
import 'element-plus/theme-chalk/dark/css-vars.css';
import App from './App.vue';
import { router } from './router';
import { pinia } from './stores';
import { usePreferencesStore } from './stores/preferences';
import './styles/index.css';

const app = createApp(App);
app.use(pinia);
usePreferencesStore(pinia);
app.use(router);
app.use(AuroraUi);
app.mount('#app');
