import { Directive, OnInit, ElementRef, HostListener, Renderer2 } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[appPriceInput]',
  standalone: true,
})
export class PriceInputDirective implements OnInit {
    private currencyChars = new RegExp('[^0-9.,]', 'g');

    constructor(
        public el: ElementRef,
        public renderer: Renderer2,
        private control: NgControl) {}

    ngOnInit() {
        this.format(this.el.nativeElement.value);
    }

    @HostListener('input', ['$event'])
    onInput(event: Event) {
        this.format((event.target as HTMLInputElement).value);
    }

    @HostListener('paste', ['$event'])
    onPaste(event: ClipboardEvent) {
        event.preventDefault();
        const pasted = event.clipboardData?.getData('text') ?? '';
        this.format(pasted);
    }

    format(val: string) {
        const normalized = val.replace(',', '.');
        const cleaned = normalized.replace(this.currencyChars, '');
        const [intPart, decPart] = cleaned.split('.');

        const intBig = BigInt(intPart || '0');
        const MAX_DECIMAL = 9999999999999999n;
        const intNumber = intBig > MAX_DECIMAL ? 0 : Number(intBig);

        const intFormatted = intNumber.toLocaleString('en-US').replace(/,/g, '\u00A0');
        const decFormatted = decPart !== undefined ? '.' + decPart.slice(0, 2) : '';
        const formatted = intFormatted + decFormatted;

        this.renderer.setProperty(this.el.nativeElement, 'value', formatted);
        this.control.control?.setValue(formatted, { emitEvent: false });
    }
}