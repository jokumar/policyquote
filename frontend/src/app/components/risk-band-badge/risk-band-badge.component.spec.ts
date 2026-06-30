import { TestBed } from '@angular/core/testing';
import { RiskBandBadgeComponent } from './risk-band-badge.component';

describe('RiskBandBadgeComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RiskBandBadgeComponent],
    }).compileComponents();
  });

  it('renders the STANDARD band with the standard modifier class', () => {
    const fixture = TestBed.createComponent(RiskBandBadgeComponent);
    fixture.componentInstance.riskBand = 'STANDARD';
    fixture.detectChanges();

    const badge: HTMLElement = fixture.nativeElement.querySelector('.badge');
    expect(badge.textContent?.trim()).toBe('STANDARD');
    expect(badge.classList).toContain('badge--standard');
  });

  it('maps HIGH RISK to the high-risk modifier class', () => {
    const fixture = TestBed.createComponent(RiskBandBadgeComponent);
    fixture.componentInstance.riskBand = 'HIGH RISK';
    fixture.detectChanges();

    const badge: HTMLElement = fixture.nativeElement.querySelector('.badge');
    expect(badge.classList).toContain('badge--high-risk');
  });

  it('updates reactively when the riskBand input changes', () => {
    const fixture = TestBed.createComponent(RiskBandBadgeComponent);
    fixture.componentInstance.riskBand = 'STANDARD';
    fixture.detectChanges();

    fixture.componentInstance.riskBand = 'ELEVATED';
    fixture.detectChanges();

    const badge: HTMLElement = fixture.nativeElement.querySelector('.badge');
    expect(badge.textContent?.trim()).toBe('ELEVATED');
    expect(badge.classList).toContain('badge--elevated');
  });
});
