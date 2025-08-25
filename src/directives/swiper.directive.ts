import { Directive, ElementRef, Input, AfterViewInit } from '@angular/core';
import { SwiperContainer } from 'swiper/element';

@Directive({
  selector: 'swiper-container',
  standalone: true,
})
export class SwiperDirective implements AfterViewInit {
  @Input() slidesPerView?: number;
  @Input() pagination?: boolean;
  @Input() loop?: boolean;
  @Input() autoplay?: any;

  constructor(private el: ElementRef<SwiperContainer>) {}

  ngAfterViewInit(): void {
    Object.assign(this.el.nativeElement, {
      slidesPerView: this.slidesPerView || 1,
      pagination: this.pagination ? { clickable: true } : false,
      loop: this.loop || false,
      autoplay: this.autoplay || false,
    });

    this.el.nativeElement.initialize();
  }
}
