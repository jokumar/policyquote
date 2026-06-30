import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { QuoteFormValue, QuoteResult } from '../models/policy.model';

/**
 * Talks to the PolicyQuote backend.
 *
 * The brief asks specifically for RxJS HttpClient to call POST /policy/quote,
 * so this method returns an Observable<QuoteResult>. The *component* is where
 * we bridge that Observable into Signals for UI state — the service stays a
 * thin, pure data-access layer with no UI concerns, which keeps it easy to
 * test and reuse.
 */
@Injectable({ providedIn: 'root' })
export class QuoteService {
  // Angular's modern `inject()` function instead of constructor injection —
  // cleaner in standalone apps and the current idiomatic style in Angular 18.
  private readonly http = inject(HttpClient);

  // Base URL of the local backend. In a real app this would come from an
  // environment file (environment.ts) rather than being hard-coded.
  private readonly apiUrl = 'http://localhost:3000';

  getQuote(formValue: QuoteFormValue): Observable<QuoteResult> {
    return this.http.post<QuoteResult>(`${this.apiUrl}/policy/quote`, formValue);
  }
}
