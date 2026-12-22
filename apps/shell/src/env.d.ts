/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_CORE_ENTRY?: string;
  readonly VITE_API_PROXY_TARGET?: string;
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
