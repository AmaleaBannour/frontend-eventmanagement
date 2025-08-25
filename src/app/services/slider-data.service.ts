import { Injectable } from '@angular/core';
import { SliderService } from './slider.service';
import { BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class SliderDataService {
  private slidesSource = new BehaviorSubject<any[]>([]);
  currentSlides = this.slidesSource.asObservable();

  constructor(private sliderService: SliderService) {}

  loadSlides() {
    return this.sliderService.getSliders().pipe(
      tap((response) => {
        this.slidesSource.next(response.data);
      })
    );
  }

  addSlide(slide: any) {
    const current = this.slidesSource.value;
    this.slidesSource.next([...current, slide]);
  }

  removeSlide(id: number) {
    const current = this.slidesSource.value;
    this.slidesSource.next(current.filter((slide) => slide.id !== id));
  }
}
