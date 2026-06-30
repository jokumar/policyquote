import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
  FormGroup,
} from '@angular/forms';
import { QuoteService } from './services/quote.service';
import { RiskBandBadgeComponent } from './components/risk-band-badge/risk-band-badge.component';
import {
  PropertyType,
  QuoteErrorResponse,
  QuoteFormValue,
  QuoteResult,
} from './models/policy.model';
import { HttpErrorResponse } from '@angular/common/http';

/**
 * Root component: the PolicyQuote single-page quoting tool.
 *
 * --- Why Signals for UI state (the core of the brief) ---
 * The brief requires Signals — not BehaviorSubject/Subject — for local UI
 * state. The three required pieces of state are:
 *   - loading:      is a request in flight?
 *   - quoteResult:  the latest successful quote (or null)
 *   - errorMessage: a user-facing error string (or null)
 *
 * Signals are Angular's fine-grained reactivity primitive. Unlike RxJS
 * Subjects, they're synchronous, always hold a current value, and the
 * template re-renders precisely the parts that read a changed signal — no
 * manual subscription/unsubscription and no risk of subscription leaks.
 *
 * Note the deliberate split: RxJS is still used for the *HTTP call* (an
 * Observable is the natural fit for a one-shot async stream), but the
 * resulting UI *state* lives in Signals. Bridging happens in onSubmit():
 * we subscribe once to the Observable and write its outcome into signals.
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RiskBandBadgeComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  private readonly fb = inject(FormBuilder);
  private readonly quoteService = inject(QuoteService);

  readonly propertyTypes: PropertyType[] = ['House', 'Flat', 'Bungalow'];

  // --- The three required UI-state signals ---
  readonly loading = signal(false);
  readonly quoteResult = signal<QuoteResult | null>(null);
  readonly errorMessage = signal<string | null>(null);

  // A computed signal: derives "do we have a result to show?" from quoteResult.
  // Demonstrates computed() deriving view state rather than storing a second
  // copy that could drift out of sync.
  readonly hasResult = computed(() => this.quoteResult() !== null);

  // Reactive form. Validators here mirror the backend's Zod rules so the user
  // gets instant client-side feedback, but the backend remains the source of
  // truth (never trust the client) — the server re-validates everything.
  readonly quoteForm: FormGroup = this.fb.group({
    customerName: ['', [Validators.required, Validators.maxLength(100)]],
    age: [
      null,
      [Validators.required, Validators.min(18), Validators.max(99)],
    ],
    propertyType: ['House', [Validators.required]],
    propertyValue: [
      null,
      [Validators.required, Validators.min(1), Validators.max(10_000_000)],
    ],
    postcode: ['', [Validators.required, Validators.maxLength(10)]],
    previousClaims: [
      0,
      [Validators.required, Validators.min(0), Validators.max(20)],
    ],
  });

  onSubmit(): void {
    // Guard: if the form is invalid, surface validation messages and stop.
    if (this.quoteForm.invalid) {
      this.quoteForm.markAllAsTouched();
      this.errorMessage.set('Please correct the highlighted fields before requesting a quote.');
      return;
    }

    // Reset transient state and enter the loading state.
    this.loading.set(true);
    this.errorMessage.set(null);
    this.quoteResult.set(null);

    const formValue = this.quoteForm.getRawValue() as QuoteFormValue;

    // Subscribe once to the HTTP Observable and bridge its outcome into signals.
    this.quoteService.getQuote(formValue).subscribe({
      next: (result) => {
        this.quoteResult.set(result);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage.set(this.extractErrorMessage(err));
        this.loading.set(false);
      },
    });
  }

  /**
   * Turns an HttpErrorResponse into a friendly, user-facing message.
   * Handles the backend's structured { error, issues } shape, network
   * failures (status 0), and an unexpected-error fallback.
   */
  private extractErrorMessage(err: HttpErrorResponse): string {
    if (err.status === 0) {
      return 'Could not reach the quoting service. Is the backend running on port 3000?';
    }

    const body = err.error as QuoteErrorResponse | undefined;
    if (body?.issues && body.issues.length > 0) {
      return `Validation failed: ${body.issues.join('; ')}`;
    }
    if (body?.error) {
      return body.error;
    }
    return 'Something went wrong while generating your quote. Please try again.';
  }

  // Convenience getter for cleaner template access to form controls.
  get f() {
    return this.quoteForm.controls;
  }
}
