/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Optional raw ad markup injected into the horizontal AdSlot (e.g. an ad network's snippet). */
  readonly VITE_AD_HORIZONTAL_HTML?: string
  /** Optional raw markup for the sidebar AdSlot variant. */
  readonly VITE_AD_SIDEBAR_HTML?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

