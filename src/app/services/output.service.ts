import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class OutputService {
  private apiUrl = 'http://localhost:8000/api';

  constructor(private http: HttpClient) { }

  getOutputs(eventId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/events/${eventId}/outputs`);
  }

  addOutput(outputData: FormData): Observable<any> {
    return this.http.post(`${this.apiUrl}/outputs`, outputData);
  }

  getCategories(): Observable<any> {
    return this.http.get(`${this.apiUrl}/categories`);
  }
}