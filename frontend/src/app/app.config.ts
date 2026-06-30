import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';

/**
 * Application-level providers for this standalone (NgModule-free) app.
 * provideHttpClient() makes HttpClient injectable app-wide — required for
 * QuoteService to call the backend.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideHttpClient(),
  ],
};
