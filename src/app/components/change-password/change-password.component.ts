import { Component } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-change-password',
  standalone:true,
  imports:[CommonModule,FormsModule],
  templateUrl: './change-password.component.html',
  styleUrls: ['./change-password.component.css']
})
export class ChangePasswordComponent {
  oldPassword: string = '';
  newPassword: string = '';
  confirmPassword: string = '';
  errorMessage: string = '';
  isTemporary: boolean;

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.isTemporary = this.authService.currentUserValue?.temporary_password;
  }

  onSubmit() {
    if (this.newPassword !== this.confirmPassword) {
      this.errorMessage = 'كلمة المرور الجديدة غير متطابقة';
      return;
    }
    const oldPass = this.isTemporary ? this.newPassword : this.oldPassword;

    this.authService.changePassword(oldPass, this.newPassword).subscribe(
      () => {
        const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/dashboard';
        this.router.navigateByUrl(returnUrl);
      },
      error => {
        this.errorMessage = error.error?.message || 'حدث خطأ أثناء تغيير كلمة المرور';
      }
    );
  }
}