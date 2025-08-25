import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';
import Pusher from 'pusher-js';

@Injectable({
  providedIn: 'root',
})
export class ChatService {
  private apiUrl = 'http://localhost:8000/api';
  private messagesSubject = new Subject<any>();
  public messages$ = this.messagesSubject.asObservable();
  private pusher: Pusher;

  constructor(private http: HttpClient) {
    this.pusher = new Pusher('59fc9c8171b83a3e0246', {
      cluster: 'mt1',
      forceTLS: true,
    });
  }
  subscribeToChannel(fromUserId: number, toUserId: number): void {
    const channelName = `chat-channel-${Math.min(
      fromUserId,
      toUserId
    )}-${Math.max(fromUserId, toUserId)}`;
    console.log('Subscribing to channel:', channelName);
    const channel = this.pusher.subscribe(channelName);
    channel.bind('new-message', (message: any) => {
      console.log('New message received:', message);
      this.messagesSubject.next(message);
    });
  }

  sendMessage(
    fromUserId: number,
    toUserId: number,
    message: string
  ): Observable<any> {
    console.log('Sending message:', { fromUserId, toUserId, message });
    return this.http.post(`${this.apiUrl}/send-message`, {
      from_user_id: fromUserId,
      to_user_id: toUserId,
      message,
    });
  }

  getMessages(fromUserId: number, toUserId: number): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.apiUrl}/messages/${fromUserId}/${toUserId}`
    );
  }
}
