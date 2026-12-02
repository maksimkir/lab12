/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_DOG_API_URL?: string
  readonly VITE_CAT_API_URL?: string
  readonly VITE_DOG_API_KEY?: string
  readonly VITE_CAT_API_KEY?: string
  readonly VITE_ADOPTION_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
