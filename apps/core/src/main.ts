import { createCoreApp, destroyCoreApp } from './micro/lifecycle';
import type { CoreMicroProps } from './micro/lifecycle';
import '@aurora/ui/style.css';
import 'element-plus/dist/index.css';
import 'element-plus/theme-chalk/dark/css-vars.css';
import './styles/index.css';

export async function bootstrap() {
  // 子应用首次加载时只执行一次；全局资源在 mount 中创建。
}

export async function mount(props: CoreMicroProps) {
  createCoreApp(props);
}

export async function unmount() {
  destroyCoreApp();
}

export async function update() {
  // 需要响应 props 更新时，可在这里刷新对应 store。
}

const lifecycles = { bootstrap, mount, unmount, update };

if (window.__POWERED_BY_QIANKUN__) {
  // Vite 的 HTML 入口构建可能移除模块导出；Qiankun 3 同时支持按应用名读取全局生命周期。
  Reflect.set(window, 'aurora-core', lifecycles);
} else {
  createCoreApp({});
}
