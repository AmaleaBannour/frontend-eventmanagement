import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, interval } from 'rxjs';
import { switchMap, startWith, tap, catchError } from 'rxjs/operators';
import { WebsocketService } from './websocket.service';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  private apiUrl = 'http://localhost:8000/api/notifications';
  private notificationsSubject = new BehaviorSubject<any[]>([]);
  notifications$ = this.notificationsSubject.asObservable();

  constructor(
    private http: HttpClient,
    @Inject(WebsocketService) private websocketService: WebsocketService,
    private authService: AuthService
  ) {
    this.startPolling();
    this.setupWebSocket();
  }

  private getHeaders() {
    const token = localStorage.getItem('authToken');
    return {
      headers: new HttpHeaders({
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      }),
    };
  }

  private startPolling() {
    interval(30000) 
      .pipe(
        startWith(0),
        switchMap(() => this.getUnreadNotifications()),
        catchError((error) => {
          console.error('Polling error:', error);
          return [];
        })
      )
      .subscribe();
  }

  private setupWebSocket() {
    this.authService.getCurrentUser().subscribe((user) => {
      if (user?.UserID) {
        this.websocketService.connect(user.UserID);
        this.websocketService.onNotification().subscribe((notification) => {
          const current = this.notificationsSubject.value;
          this.notificationsSubject.next([notification, ...current]);
        });
      }
    });
  }

  getUnreadNotifications() {
    return this.http.get(`${this.apiUrl}/unread`, this.getHeaders());
  }

  createNotification(data: any): Observable<any> {
    return this.http.post(this.apiUrl, data).pipe(
      catchError((error) => {
        console.error('Error creating notification:', error);
        throw error;
      })
    );
  }

  markAsRead(id: number): Observable<any> {
    return this.http.patch(`${this.apiUrl}/${id}/read`, {}).pipe(
      tap(() => {
        const current = this.notificationsSubject.value;
        const updated = current.map((n) =>
          n.id === id ? { ...n, is_read: true } : n
        );
        this.notificationsSubject.next(updated);
      }),
      catchError((error) => {
        console.error('Error marking notification as read:', error);
        throw error;
      })
    );
  }
}
