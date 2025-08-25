import { Injectable } from '@angular/core';
import {
  HttpClient,
  HttpHeaders,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SliderService {
  private apiUrl = 'http://127.0.0.1:8000/api/sliders';
  private token = localStorage.getItem('auth_token') || '';

  private httpOptions = {
    headers: new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    }),
  };

  constructor(private http: HttpClient) {}

  getSliders(): Observable<any> {
    return this.http
      .get<any>(this.apiUrl, this.httpOptions)
      .pipe(catchError(this.handleError));
  }

  createSlider(formData: FormData): Observable<any> {
    return this.http
      .post<any>(`${this.apiUrl}`, formData, {
        headers: new HttpHeaders({
          Authorization: `Bearer ${this.token}`,
        }),
      })
      .pipe(catchError(this.handleError));
  }

  updateSlider(id: number, data: any): Observable<any> {
    return this.http
      .put<any>(`${this.apiUrl}/${id}`, data, this.httpOptions)
      .pipe(catchError(this.handleError));
  }

  deleteSlider(id: number): Observable<any> {
    return this.http
      .delete<any>(`${this.apiUrl}/${id}`, this.httpOptions)
      .pipe(catchError(this.handleError));
  }

  private handleError(error: HttpErrorResponse) {
    console.error('There was an error!', error);
    if (error.error instanceof ErrorEvent) {
      console.error('An error occurred:', error.error.message);
    } else {
      console.error(
        `Backend returned code ${error.status}, ` + `body was: ${error.error}`
      );
    }

    return throwError('Something went wrong. Please try again later.');
  }
}
