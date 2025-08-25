import { Component } from '@angular/core';
import { AuthService } from '../../../services/auth.service';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule, HttpClientModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  email: string = '';
  password: string = '';
  errorMessage: string = '';

  constructor(private authService: AuthService, private router: Router) {}

    login() {
    if (!this.email || !this.password) {
      this.errorMessage = 'يرجى إدخال البريد الإلكتروني وكلمة المرور';
      return;
    }

    this.authService.login(this.email, this.password).subscribe({
      next: (response) => {
        if (this.authService.isAdmin()) {
          this.router.navigate(['/dashboard/users']);
        } else if (this.authService.isTechnicalManager()) {
          this.router.navigate(['/dashboard/events']);
        } else if (this.authService.isMember()) {
          this.router.navigate(['/dashboard/my-tasks']);
        } else {
          this.router.navigate(['/dashboard/home']);
        }
      },
      error: (error) => {
        // Try to get the Arabic error message from the server response
        if (error.error && error.error.message) {
          this.errorMessage = error.error.message;
        } else if (error.message) {
          this.errorMessage = error.message;
        } else {
          this.errorMessage = 'خطأ في تسجيل الدخول، الرجاء التحقق من البيانات';
        }
      },
    });
  }
}
