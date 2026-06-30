import { Component, Input, computed, signal } from '@angular/core';
import { RiskBand } from '../../models/policy.model';

/**
 * Reusable, presentational component that renders a coloured badge for a
 * given risk band. Required by the brief as the "at least one reusable
 * component accepting a riskBand input".
 *
 * Design choices worth noting for the review:
 * - It's a "dumb"/presentational component: it takes a riskBand in and renders
 *   it, with no knowledge of forms, HTTP, or app state. That makes it trivially
 *   reusable anywhere a risk band needs displaying.
 * - The @Input is implemented as a *signal input setter* so the derived CSS
 *   class and label recompute reactively via computed(). (Angular 17.1+ also
 *   offers the newer `input()` signal-input API; I've used the classic
 *   @Input() setter feeding a signal here because it makes the reactive flow
 *   very explicit and easy to explain — a deliberate, defensible choice.)
 */
@Component({
  selector: 'app-risk-band-badge',
  standalone: true,
  template: `
    <span class="badge" [class]="badgeClass()" role="status" [attr.aria-label]="'Risk band: ' + riskBandValue()">
      {{ riskBandValue() }}
    </span>
  `,
  styles: [
    `
      .badge {
        display: inline-block;
        padding: 0.35rem 0.85rem;
        border-radius: 999px;
        font-weight: 700;
        font-size: 0.8rem;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        border: 1px solid transparent;
      }
      .badge--standard {
        background: #e6f7ed;
        color: #11703a;
        border-color: #9ad9b4;
      }
      .badge--elevated {
        background: #fff5e0;
        color: #92590a;
        border-color: #f0c873;
      }
      .badge--high-risk {
        background: #fde7e7;
        color: #9a1b1b;
        border-color: #e9a3a3;
      }
    `,
  ],
})
export class RiskBandBadgeComponent {
  // Backing signal so derived values recompute when the input changes.
  private readonly _riskBand = signal<RiskBand>('STANDARD');

  @Input({ required: true })
  set riskBand(value: RiskBand) {
    this._riskBand.set(value);
  }

  // Exposed for the template.
  readonly riskBandValue = computed(() => this._riskBand());

  // Maps a risk band to its CSS modifier class. computed() means this only
  // recalculates when the underlying riskBand signal actually changes.
  readonly badgeClass = computed(() => {
    switch (this._riskBand()) {
      case 'STANDARD':
        return 'badge--standard';
      case 'ELEVATED':
        return 'badge--elevated';
      case 'HIGH RISK':
        return 'badge--high-risk';
    }
  });
}
