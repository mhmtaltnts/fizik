// src/vite-env.d.ts
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_APP_TITLE: string;
  readonly VITE_MODE: string;
  readonly VITE_PAYTR_MERCHANT_ID: string;
  readonly VITE_PAYTR_MERCHANT_KEY: string;
  readonly VITE_PAYTR_MERCHANT_SALT: string;
  // Diğer environment variable'larınızı buraya ekleyin
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
