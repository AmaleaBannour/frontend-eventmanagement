import { Injectable } from '@angular/core';
import { webSocket, WebSocketSubject } from 'rxjs/webSocket';
import { environment } from '../../environments/environment';
import { Observable, timer } from 'rxjs';
import { retryWhen, delayWhen, tap, filter } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class WebsocketService {
  private socket$!: WebSocketSubject<any>;
  private readonly RECONNECT_INTERVAL = 5000; 
  private readonly MAX_RECONNECT_ATTEMPTS = 5;

  constructor() {
    this.connect();
  }

  private getWebSocketUrl(userId?: number): string {
    return `ws://localhost:6001/app/${environment.pusher.key}?protocol=7${
      userId ? `&userId=${userId}` : ''
    }`;
  }

  connect(userId?: number): void {
    if (this.socket$) {
      this.socket$.complete();
    }

    const wsUrl = this.getWebSocketUrl(userId);

    this.socket$ = webSocket({
      url: wsUrl,
      serializer: (msg) => JSON.stringify(msg),
      deserializer: ({ data }) => JSON.parse(data),
      openObserver: {
        next: () => {
          console.log('WebSocket connected');
          if (userId) {
            this.subscribeToUserChannel(userId);
          }
        },
      },
      closeObserver: {
        next: () => {
          console.log('⚠ WebSocket disconnected');
          this.handleReconnect(userId);
        },
      },
    });

    this.socket$
      .pipe(
        retryWhen((errors) =>
          errors.pipe(
            tap((err) => console.error('WebSocket error:', err)),
            delayWhen(() => timer(this.RECONNECT_INTERVAL))
          )
        )
      )
      .subscribe();
  }

  private subscribeToUserChannel(userId: number): void {
    const subscribeMsg = {
      event: 'subscribe',
      data: {
        channel: `private-user.${userId}`,
        auth: {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('authToken')}`,
          },
        },
      },
    };

    this.socket$.next(subscribeMsg);
  }

  private handleReconnect(userId?: number): void {
    setTimeout(() => {
      console.log('🔄 Attempting to reconnect...');
      this.connect(userId);
    }, this.RECONNECT_INTERVAL);
  }

  onNotification(): Observable<any> {
    return this.socket$
      .asObservable()
      .pipe(
        filter((event) => event?.event === 'App\\Events\\NewNotificationEvent')
      );
  }

  close(): void {
    this.socket$.complete();
    console.log('WebSocket connection closed');
  }
}
