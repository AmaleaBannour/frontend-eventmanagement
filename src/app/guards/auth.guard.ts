import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { Observable, of } from 'rxjs';
import { map, catchError, switchMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class AuthGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(
    next: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean> | boolean {
    if (!this.authService.hasToken()) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
      return false;
    }

    // Check if user is already cached and session is valid
    const cachedUser = this.authService.currentUserValue;
    if (cachedUser && this.authService.checkSessionValidity()) {
      // Use cached user (much faster)
      if (cachedUser.temporary_password && !state.url.includes('/change-password')) {
        this.router.navigate(['/change-password'], {
          queryParams: { returnUrl: state.url }
        });
        return false;
      }

      if (!cachedUser.temporary_password && state.url.includes('/change-password')) {
        this.router.navigate(['/dashboard']);
        return false;
      }

      return true;
    }

    // Fallback to API call if not cached or session expired
    return this.authService.getCurrentUser().pipe(
      map(user => {
        this.authService.setCurrentUser(user);

        if (user.temporary_password && !state.url.includes('/change-password')) {
          this.router.navigate(['/change-password'], {
            queryParams: { returnUrl: state.url }
          });
          return false;
        }

        if (!user.temporary_password && state.url.includes('/change-password')) {
          this.router.navigate(['/dashboard']);
          return false;
        }

        return true;
      }),
      catchError(() => {
        this.authService.logout();
        this.router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
        return of(false);
      })
    );
  }
}
