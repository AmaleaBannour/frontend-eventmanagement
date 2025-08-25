import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root',
})
export class AdminOrTechnicalGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(): boolean {
    if (this.authService.isAdmin() || this.authService.isTechnicalManager()) {
      return true;
    }
    this.router.navigate(['/dashboard/home']);
    return false;
  }
}
