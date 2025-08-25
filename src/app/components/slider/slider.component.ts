import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { SliderService } from '../../services/slider.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import {
  faPlus,
  faTrash,
  faImages,
  faExclamationCircle,
  faSave,
  faTimes,
  faList,
  faImage,
} from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-slider',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FontAwesomeModule],
  templateUrl: './slider.component.html',
  styleUrls: ['./slider.component.css'],
})
export class SliderComponent implements OnInit {
  faPlus = faPlus;
  faTrash = faTrash;
  faImages = faImages;
  faExclamationCircle = faExclamationCircle;
  faSave = faSave;
  faTimes = faTimes;
  faList = faList;
  faImage = faImage;

  sliders: any[] = [];
  sliderForm: FormGroup;
  selectedFile: File | null = null;
  imagePreview: string | ArrayBuffer | null = null;
  errorMessage: string | null = null;
  isLoading: boolean = false;
  showAddForm: boolean = false;

  constructor(
    private authService: AuthService,
    private sliderService: SliderService,
    private fb: FormBuilder,
    private cdRef: ChangeDetectorRef,
    private router: Router
  ) {
    this.sliderForm = this.fb.group({
      title: ['', [Validators.required, Validators.maxLength(255)]],
      image: [null, Validators.required],
    });
  }

  ngOnInit(): void {
    this.loadSliders();
  }

  loadSliders(): void {
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login']);
      return;
    }

    this.isLoading = true;
    this.sliderService.getSliders().subscribe({
      next: (response) => {
        this.sliders = response.data;
        this.isLoading = false;
      },
      error: (error) => {
        this.handleAuthError(error);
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

  onFileSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
      this.sliderForm.patchValue({ image: this.selectedFile });

      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview = reader.result;
        this.cdRef.detectChanges();
      };
      reader.readAsDataURL(this.selectedFile);
    }
  }

  onSubmit(): void {
    if (this.sliderForm.invalid || !this.selectedFile) {
      this.showError('الرجاء إدخال جميع الحقول المطلوبة');
      return;
    }

    const formData = new FormData();
    formData.append('title', this.sliderForm.get('title')?.value || '');
    formData.append('image', this.selectedFile, this.selectedFile.name);

    console.log('FormData contents:');
    formData.forEach((value, key) => {
      console.log(key, value);
    });

    this.sliderService.createSlider(formData).subscribe({
      next: (response: any) => {
        console.log('Success:', response);
        this.loadSliders();
        this.resetForm();
        this.showAddForm = false;
      },
      error: (error: HttpErrorResponse) => {
        console.error('Error:', error);
        this.showError(this.extractErrorMessage(error));
      },
    });
  }

  deleteSlider(id: number): void {
    if (confirm('هل أنت متأكد من حذف هذا السلايد؟')) {
      this.isLoading = true;
      this.sliderService.deleteSlider(id).subscribe({
        next: () => {
          this.sliders = this.sliders.filter((s) => s.id !== id);
          this.isLoading = false;
        },
        error: (error) => {
          this.showError(error);
          this.isLoading = false;
        },
      });
    }
  }

  private showError(error: any): void {
    this.errorMessage = error?.message || 'حدث خطأ غير متوقع';
    setTimeout(() => (this.errorMessage = null), 5000);
  }

  cancelAdd(): void {
    this.showAddForm = false;
    this.resetForm();
  }

  private resetForm(): void {
    this.sliderForm.reset();
    this.selectedFile = null;
    this.imagePreview = null;
  }

  private extractErrorMessage(error: HttpErrorResponse): string {
    if (error.status === 401) {
      this.router.navigate(['/login']);
      return 'غير مصرح بالوصول - يرجى تسجيل الدخول';
    }
    return error.error?.message || error.message || 'حدث خطأ غير متوقع';
  }

  private handleAuthError(error: any): void {
    if (error.status === 401) {
      localStorage.removeItem('auth_token');
      this.router.navigate(['/login']);
    }
    this.isLoading = false;
  }
}
