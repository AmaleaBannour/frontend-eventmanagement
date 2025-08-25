import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable ,of} from 'rxjs';
import { AuthService } from './auth.service';
import { catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class EventService {
  private apiUrl = 'http://localhost:8000/api/events';

  constructor(private http: HttpClient, private authService: AuthService) {}

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    });
  }

  getEventTypes(): Observable<any> {
    return this.http.get(`${this.apiUrl}/getTypes`, {
      headers: this.getHeaders(),
    });
  }

  createEvent(event: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/createEvent`, event, {
      headers: this.getHeaders(),
    });
  }

 getEvents(): Observable<any> {
  return this.http.get(`${this.apiUrl}/getAll`).pipe( 
    catchError(error => {
      console.error('Error fetching events:', error);
      return of({ data: [] });
    })
  );
}

  getEvent(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/getOne/${id}`, {
      headers: this.getHeaders(),
    });
  }

  updateEvent(id: number, event: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/update/${id}`, event, {
      headers: this.getHeaders(),
    });
  }

  deleteEvent(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/delete/${id}`, {
      headers: this.getHeaders(),
    });
  }
}
