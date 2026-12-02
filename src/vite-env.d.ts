/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Override the lead endpoint (default "/api/lead"). */
  readonly VITE_LEAD_API?: string;
  /** Override the country endpoint (default "/api/geo"). */
  readonly VITE_GEO_API?: string;
  /**
   * Override the email endpoint (default https://formsubmit.co/ajax/<LEAD_EMAIL>).
   * After activating FormSubmit you can use its random alias here to keep the address out of the page.
   */
  readonly VITE_LEAD_EMAIL_ENDPOINT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
