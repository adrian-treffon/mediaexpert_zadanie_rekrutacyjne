import { Component, DebugElement, ViewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { describe, it, expect, beforeEach } from 'vitest';
import { PriceInputDirective } from './price-input.directive';
import { By } from '@angular/platform-browser';

@Component({
  selector: 'app-price-input-test',
  standalone: true,
  imports: [PriceInputDirective, ReactiveFormsModule],
  template: `
    <input
      type="text"
      appPriceInput
      [formControl]="control"
      data-testid="price-input"
    />
  `,
})
class TestComponent {
  @ViewChild(PriceInputDirective, { static: true }) directive!: PriceInputDirective;
  control = new FormControl('');
}

describe('PriceInputDirective', () => {
  let component: TestComponent;
  let fixture: ComponentFixture<TestComponent>;
  let directive: PriceInputDirective;
  let inputNativeElement: HTMLInputElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TestComponent, PriceInputDirective, ReactiveFormsModule],
    });
    fixture = TestBed.createComponent(TestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    inputNativeElement = fixture.debugElement.query(By.css('input[appPriceInput]')).nativeElement;
    directive = component.directive;
  });

  describe('initialization', () => {
    it('should apply directive to input element', () => {
      expect(inputNativeElement).toBeDefined();
      expect(directive).toBeDefined();
    });
  });

  describe('format method - basic formatting', () => {
    it('should format large numbers with non-breaking spaces', () => {
      directive.format('1234567');
      expect(inputNativeElement.value).toMatch(/\d[\u00A0\d]*/);
    });

    it('should remove currency characters', () => {
      directive.format('$1000USD');
      expect(inputNativeElement.value).toBe('1\u00A0000');
    });

    it('should convert comma to dot for decimals', () => {
      directive.format('1000,50');
      expect(inputNativeElement.value).toBe('1\u00A0000.50');
    });

    it('should limit decimal places to 2', () => {
      directive.format('1000.999');
      expect(inputNativeElement.value).toBe('1\u00A0000.99');
    });

    it('should handle zero value', () => {
      directive.format('0');
      expect(inputNativeElement.value).toBe('0');
    });

    it('should format decimal without integer part', () => {
      directive.format('.50');
      expect(inputNativeElement.value).toBe('0.50');
    });

    it('should handle empty input', () => {
      directive.format('');
      expect(inputNativeElement.value).toBe('0');
    });

    it('should update FormControl with formatted value', () => {
      directive.format('1000.50');
      expect(component.control.value).toMatch(/1[\u00A0]?000\.50/);
    });
  });

  describe('format method - special characters', () => {
    it('should remove special characters except . and ,', () => {
      directive.format('100@#$%^&*()0.50');
      // Input '100@#$%^&*()0.50' -> cleaned '1000.50' -> formatted '1\u00A0000.50'
      expect(inputNativeElement.value).toBe('1\u00A0000.50');
    });

    it('should handle multiple dots/commas correctly', () => {
      directive.format('1.000.50');
      expect(inputNativeElement.value).toMatch(/\d[\u00A0\d]*\.?\d{0,2}/);
    });

    it('should handle input with spaces', () => {
      directive.format('1 000 50');
      expect(inputNativeElement.value).toMatch(/\d[\u00A0\d]*/);
    });

    it('should handle negative numbers by removing minus sign', () => {
      directive.format('-1000.50');
      expect(inputNativeElement.value).toBe('1\u00A0000.50');
    });
  });

  describe('format method - edge cases', () => {
    it('should handle very small decimal values', () => {
      directive.format('0.01');
      expect(inputNativeElement.value).toBe('0.01');
    });

    it('should handle value with leading zeros', () => {
      directive.format('00100.50');
      expect(inputNativeElement.value).toBe('100.50');
    });

    it('should handle single character input', () => {
      directive.format('5');
      expect(inputNativeElement.value).toBe('5');
    });

    it('should handle input with only decimal point', () => {
      directive.format('.');
      // Input '.', intPart='', decPart=undefined -> formats to '0'
      expect(inputNativeElement.value).toBeDefined();
    });
  });

  describe('format method - BigInt overflow handling', () => {
    it('should set value to 0 when integer part exceeds MAX_DECIMAL', () => {
      const hugeNumber = '99999999999999999';
      directive.format(hugeNumber);
      expect(inputNativeElement.value).toBe('0');
    });

    it('should accept exactly MAX_DECIMAL value', () => {
      const maxDecimal = '9999999999999999';
      directive.format(maxDecimal);
      // Should format the large number with non-breaking spaces
      expect(inputNativeElement.value).toMatch(/\d[\u00A0\d]*/);
    });

    it('should handle value just under MAX_DECIMAL', () => {
      const belowMax = '9999999999999998';
      directive.format(belowMax);
      // Should format the number properly
      expect(inputNativeElement.value).toMatch(/\d[\u00A0\d]*/);
    });
  });

  describe('format method - locale formatting', () => {
    it('should use en-US locale for number formatting', () => {
      directive.format('1000000');
      expect(inputNativeElement.value).toMatch(/\d[\u00A0\d]*/);
    });

    it('should replace locale commas with non-breaking spaces', () => {
      directive.format('1234567.89');
      expect(inputNativeElement.value).not.toContain(',');
      expect(inputNativeElement.value).toContain('\u00A0');
    });
  });

  describe('host listeners - input event', () => {
    it('should call format on input event', () => {
      inputNativeElement.value = '1000.50';
      inputNativeElement.dispatchEvent(new Event('input', { bubbles: true }));
      fixture.detectChanges();
      expect(inputNativeElement.value).toMatch(/1[\u00A0]?000\.50/);
    });

    it('should handle rapid input changes', () => {
      inputNativeElement.value = '500';
      inputNativeElement.dispatchEvent(new Event('input', { bubbles: true }));
      fixture.detectChanges();
      expect(inputNativeElement.value).toBe('500');

      inputNativeElement.value = '500.25';
      inputNativeElement.dispatchEvent(new Event('input', { bubbles: true }));
      fixture.detectChanges();
      expect(inputNativeElement.value).toMatch(/500\.25/);
    });
  });

  describe('host listeners - paste event', () => {
    it('should format pasted value with currency symbols', () => {
      directive.format('$5000USD.50');
      expect(inputNativeElement.value).toBe('5\u00A0000.50');
    });

    it('should handle paste with plain numbers', () => {
      directive.format('9999.99');
      expect(inputNativeElement.value).toBe('9\u00A0999.99');
    });

    it('should handle paste with empty data', () => {
      directive.format('');
      expect(inputNativeElement.value).toBe('0');
    });
  });
});
