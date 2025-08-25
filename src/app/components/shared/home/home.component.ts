import {
  Component,
  OnInit,
  ViewChild,
  ElementRef,
  CUSTOM_ELEMENTS_SCHEMA,
} from '@angular/core';
import { register } from 'swiper/element/bundle';
import { SwiperDirective } from '../../../../directives/swiper.directive';
import { CommonModule } from '@angular/common';
import { Swiper } from 'swiper/types';
import { Autoplay, Pagination } from 'swiper/modules';
import { SliderDataService } from '../../../services/slider-data.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, SwiperDirective],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class HomeComponent implements OnInit {
  @ViewChild('swiperContainer') swiperContainer!: ElementRef;
  private swiper?: Swiper;
  slides: any[] = [];
  isLoading = true;

  focusAreas = [
    {
      icon: 'assets/youth-icon.png',
      title: 'تمكين الشباب',
      description:
        'تشجيع مشاركة الشباب الفعّالة في التنمية المجتمعية من خلال ورش العمل، والندوات، وبرامج التدريب.',
    },
    {
      icon: 'assets/culture-icon.png',
      title: 'إحياء الثقافة',
      description:
        'تعزيز التراث الثقافي وتشجيع التعبير الإبداعي من خلال الفعاليات الفنية، والمعارض، والمناقشات.',
    },
    {
      icon: 'assets/cohesion-icon.png',
      title: 'التماسك الاجتماعي',
      description:
        'سد الفجوات بين شرائح المجتمع المختلفة من خلال تنظيم أنشطة شاملة وتعزيز التفاهم والتعاون.',
    },
    {
      icon: 'assets/education-icon.png',
      title: 'المبادرات التعليمية',
      description:
        'توفير منصات لتبادل المعرفة، وفرص الإرشاد، وبرامج بناء المهارات لتعزيز النمو الشخصي والمهني.',
    },
    {
      icon: 'assets/service-icon.png',
      title: 'الخدمة المجتمعية',
      description:
        'معالجة القضايا المجتمعية من خلال فعاليات تزيد الوعي وتعزز الحلول الفعّالة.',
    },
  ];

  constructor(private sliderDataService: SliderDataService) {
    register();
  }

  ngOnInit(): void {
    this.sliderDataService.loadSlides().subscribe({
      next: () => {
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      },
    });
    this.sliderDataService.currentSlides.subscribe((slides) => {
      this.slides = slides.map((slide) => ({
        ...slide,
        imageUrl: `http://localhost:8000/storage/${slide.image_path}`,
      }));

      if (this.swiper) {
        this.swiper.update();
      }
    });
  }

  ngAfterViewInit() {
    this.initSwiper();
  }

  private initSwiper() {
    const swiperEl = this.swiperContainer.nativeElement;

    Object.assign(swiperEl, {
      modules: [Autoplay, Pagination],
      slidesPerView: 1,
      spaceBetween: 0,
      loop: true,
      autoplay: {
        delay: 3000,
        disableOnInteraction: false,
        pauseOnMouseEnter: true,
      },
      pagination: {
        clickable: true,
        dynamicBullets: true,
      },
    });

    swiperEl.initialize();
    this.swiper = swiperEl.swiper;
  }
}
