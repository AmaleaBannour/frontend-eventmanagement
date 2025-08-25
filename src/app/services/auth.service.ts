import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap, catchError, map, switchMap } from 'rxjs/operators';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = 'http://localhost:8000/api';
  private tokenKey = 'auth_token';
  private lastActivityTime = Date.now();
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(
    this.hasToken()
  );
  private currentUserSubject = new BehaviorSubject<any>(
    this.getStoredUser()
  );

  constructor(
    private http: HttpClient,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.setupActivityMonitoring();
  }

  private getStoredUser(): any {
    if (isPlatformBrowser(this.platformId)) {
      try {
        return JSON.parse(localStorage.getItem('currentUser') || 'null');
      } catch {
        return null;
      }
    }
    return null;
  }

  private setupActivityMonitoring(): void {
    if (isPlatformBrowser(this.platformId)) {
      window.addEventListener('mousemove', () => this.resetActivityTimer());
      window.addEventListener('keypress', () => this.resetActivityTimer());
    }
  }

  private resetActivityTimer(): void {
    this.lastActivityTime = Date.now();
  }

  checkSessionValidity(): boolean {
    const token = this.getToken();
    if (!token) return false;

    try {
      const tokenExp = this.getTokenExpiration(token);
      const isExpired = Date.now() >= tokenExp * 1000;
      const isIdle = Date.now() - this.lastActivityTime > 30 * 60 * 1000;

      return !isExpired && !isIdle;
    } catch {
      return false;
    }
  }

  private getTokenExpiration(token: string): number {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp;
  }

      login(email: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, { email, password }).pipe(
        tap((response: any) => {
            if (response.token) {
                this.setToken(response.token);
                this.setCurrentUser(response.user);

                if ([1, 2].includes(response.user.RoleID)) {
                    this.router.navigate(['/dashboard']);
                }
                else if (response.requires_password_change) {
                    this.router.navigate(['/change-password']);
                } else {
                    this.router.navigate(['/volunteer-dashboard']);
                }
            }
        })
    );
}

  isAuthenticated(): Observable<boolean> {
    if (!this.checkSessionValidity()) {
      return of(false);
    }
    return this.getCurrentUser().pipe(
      map((user) => {
        this.setCurrentUser(user);
        return true;
      }),
      catchError(() => of(false))
    );
  }

  isAdmin(): boolean {
    const user = this.currentUserValue;
    return user?.RoleID === 1;
  }

  isTechnicalManager(): boolean {
    const user = this.currentUserValue;
    return user?.RoleID === 2;
  }

  isMember(): boolean {
    const user = this.currentUserValue;
    return user?.RoleID === 3;
  }

  get currentUserValue() {
    return this.currentUserSubject.value;
  }

  getToken(): string | null {
    if (isPlatformBrowser(this.platformId)) {
      return localStorage.getItem(this.tokenKey);
    }
    return null;
  }

  logout(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(this.tokenKey);
      localStorage.removeItem('currentUser');
    }
    this.isAuthenticatedSubject.next(false);
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  setToken(token: string): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(this.tokenKey, token);
    }
    this.isAuthenticatedSubject.next(true);
  }

  hasToken(): boolean {
    return !!this.getToken();
  }

  getCurrentUser(): Observable<any> {
    return this.http.get(`${this.apiUrl}/users/current-user`);
  }

  getCurrentUserId(): number | null {
    const user = this.currentUserValue;
    return user?.UserID || user?.id || null;
  }

  setCurrentUser(user: any): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('currentUser', JSON.stringify(user));
    }
    this.currentUserSubject.next(user);
  }

  isTemporaryPassword(): Observable<boolean> {
  return this.http.get<{temporary: boolean}>('/api/user/password-status').pipe(
    map(res => res.temporary)
  );
}

 changePassword(oldPassword: string, newPassword: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/change-password`, {
      old_password: oldPassword,
      new_password: newPassword
    }).pipe(
      tap(() => {
        if (this.currentUserValue) {
          const updatedUser = { ...this.currentUserValue, temporary_password: false };
          this.setCurrentUser(updatedUser);
        }
      })
    );
  }
}
