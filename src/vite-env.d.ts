/// <reference types="vite/client" />

/** Public site URL with a trailing slash; set in vite.config.ts. */
declare const __SITE_URL__: string;

interface ImportMetaEnv {
  /** "1" shows draft articles in a production build (demo previews only). */
  readonly VITE_SHOW_DRAFTS?: string;
}
