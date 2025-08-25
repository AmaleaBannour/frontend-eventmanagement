import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SessionService {
  private lastActivityTime = Date.now();

  constructor(private http: HttpClient) {}

  refreshToken() {
    return this.http.post('/api/auth/refresh', {}).pipe(
      tap((response: any) => {
        localStorage.setItem('auth_token', response.token);
        this.resetActivityTimer();
      })
    );
  }

  resetActivityTimer() {
    this.lastActivityTime = Date.now();
  }

  checkSession() {
    const idleTime = Date.now() - this.lastActivityTime;
    const token = localStorage.getItem('auth_token');

    if (!token) return false;
    
    if (idleTime > 30 * 60 * 1000) {
      return false;
    }

    return true;
  }
}
