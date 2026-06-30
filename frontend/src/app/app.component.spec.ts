import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideHttpClient()],
    }).compileComponents();
  });

  it('should create the component', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should start with empty UI-state signals', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const component = fixture.componentInstance;
    expect(component.loading()).toBe(false);
    expect(component.quoteResult()).toBeNull();
    expect(component.errorMessage()).toBeNull();
  });

  // --- Bonus requirement: form rejects submission when age is outside 18-99 ---
  describe('age validation (18-99)', () => {
    it('marks the form invalid when age is below 18', () => {
      const fixture = TestBed.createComponent(AppComponent);
      const component = fixture.componentInstance;

      component.quoteForm.patchValue({
        customerName: 'Test User',
        age: 17,
        propertyType: 'House',
        propertyValue: 300000,
        postcode: 'D04 X2N1',
        previousClaims: 0,
      });

      expect(component.quoteForm.get('age')?.valid).toBe(false);
      expect(component.quoteForm.valid).toBe(false);
    });

    it('marks the form invalid when age is above 99', () => {
      const fixture = TestBed.createComponent(AppComponent);
      const component = fixture.componentInstance;

      component.quoteForm.patchValue({
        customerName: 'Test User',
        age: 100,
        propertyType: 'House',
        propertyValue: 300000,
        postcode: 'D04 X2N1',
        previousClaims: 0,
      });

      expect(component.quoteForm.get('age')?.valid).toBe(false);
    });

    it('accepts a valid age within 18-99 (form becomes valid)', () => {
      const fixture = TestBed.createComponent(AppComponent);
      const component = fixture.componentInstance;

      component.quoteForm.patchValue({
        customerName: 'Test User',
        age: 35,
        propertyType: 'House',
        propertyValue: 300000,
        postcode: 'D04 X2N1',
        previousClaims: 0,
      });

      expect(component.quoteForm.get('age')?.valid).toBe(true);
      expect(component.quoteForm.valid).toBe(true);
    });

    it('does not submit (sets an error) when the form is invalid', () => {
      const fixture = TestBed.createComponent(AppComponent);
      const component = fixture.componentInstance;

      component.quoteForm.patchValue({ age: 5 });
      component.onSubmit();

      expect(component.errorMessage()).not.toBeNull();
      expect(component.quoteResult()).toBeNull();
    });
  });
});
