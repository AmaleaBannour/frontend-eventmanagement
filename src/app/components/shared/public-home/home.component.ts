import { Component, OnInit, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { register } from 'swiper/element/bundle';
import { SwiperDirective } from '../../../../directives/swiper.directive';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from '../../shared/header/header.component';
import { FooterComponent } from '../../shared/footer/footer.component';
import { SliderService } from '../../../services/slider.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, SwiperDirective, HeaderComponent, FooterComponent],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class PublicHomeComponent implements OnInit {
  slides: any[] = [];
  isLoading = true;

  // slides = [
  //   {
  //     image: 'assets/slider1.jpg',
  //     title: 'الحركة الوطنية للبناء',
  //     description: 'نحو مجتمع متماسك ومبني على أسس سليمة',
  //   },
  //   {
  //     image: 'assets/slider2.jpg',
  //     title: 'تمكين الشباب',
  //     description: 'برامج تدريبية وتأهيلية للشباب السوري',
  //   },
  //   {
  //     image: 'assets/slider3.jpg',
  //     title: 'إحياء الثقافة',
  //     description: 'الحفاظ على التراث الثقافي وتعزيزه',
  //   },
  // ];

  focusAreas = [
    {
      title: 'تمكين الشباب',
      description:
        'تشجيع مشاركة الشباب الفعّالة في التنمية المجتمعية من خلال ورش العمل، والندوات، وبرامج التدريب.',
    },
    {
      title: 'إحياء الثقافة',
      description:
        'تعزيز التراث الثقافي وتشجيع التعبير الإبداعي من خلال الفعاليات الفنية، والمعارض، والمناقشات.',
    },
    {
      title: 'التماسك الاجتماعي',
      description:
        'سد الفجوات بين شرائح المجتمع المختلفة من خلال تنظيم أنشطة شاملة وتعزيز التفاهم والتعاون.',
    },
    {
      title: 'المبادرات التعليمية',
      description:
        'توفير منصات لتبادل المعرفة، وفرص الإرشاد، وبرامج بناء المهارات لتعزيز النمو الشخصي والمهني.',
    },
    {
      title: 'الخدمة المجتمعية',
      description:
        'معالجة القضايا المجتمعية من خلال فعاليات تزيد الوعي وتعزز الحلول الفعّالة.',
    },
  ];

  constructor(private sliderService: SliderService) {
    register();
  }

  ngOnInit(): void {
    this.loadSlides();
  }

  loadSlides(): void {
    this.sliderService.getSliders().subscribe({
      next: (response) => {
        this.slides = response.data || response;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading slides:', error);
        this.isLoading = false;
        this.slides = this.getDefaultSlides();
      },
    });
  }

  getImageUrl(path: string): string {
    // Return logo as fallback for empty paths
    if (!path) return 'assets/logo.png';

    // If it's already a full URL, return as is
    if (path.startsWith('http')) return path;

    // If it's a local asset, return as is
    if (path.startsWith('assets/')) return path;

    // For backend storage images, construct the full URL
    try {
      return `http://localhost:8000/storage/${path}`;
    } catch (error) {
      console.warn('Error constructing image URL:', error);
      return 'assets/logo.png';
    }
  }

  onImageError(event: any): void {
    console.warn('Image failed to load:', event.target.src);
    // Set fallback to logo
    event.target.src = 'assets/logo.png';
    // Prevent infinite error loops
    event.target.onerror = null;
  }

  private getDefaultSlides() {
    return [
      {
        image_path: 'assets/logo.png',
        title: 'الحركة الوطنية للبناء',
        description: 'نحو مجتمع متماسك ومبني على أسس سليمة',
      },
    ];
  }
}
