import { Injectable } from '@angular/core';
import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

@Injectable({
  providedIn: 'root',
})
export class EchoService {
  echo: any;

  constructor() {
    (window as any).Pusher = Pusher;
    this.echo = new Echo({
      broadcaster: 'pusher',
      key: '59fc9c8171b83a3e0246',
      cluster: 'mt1',
      forceTLS: true,
    });
  }

  listen(channel: string, event: string, callback: Function) {
    this.echo.channel(channel).listen(event, callback);
  }
}
