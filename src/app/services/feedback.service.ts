import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable,throwError  } from 'rxjs';
import { Feedback } from '../models/feedback';
import { catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class FeedbackService {
  private apiUrl = 'http://localhost:8000/api/feedback'; 

  constructor(private http: HttpClient) { }

  submitFeedback(feedback: Feedback): Observable<any> {
  return this.http.post(this.apiUrl, feedback).pipe(
    catchError(error => {
      console.error('Error submitting feedback:', error);
      let errorMsg = 'حدث خطأ غير متوقع';
      
      if (error.status === 500) {
        errorMsg = 'خطأ في الخادم الداخلي، يرجى المحاولة لاحقاً';
      } else if (error.error && error.error.message) {
        errorMsg = error.error.message;
      }
      
      return throwError(errorMsg);
    })
  );
}

  getFeedbacks(): Observable<Feedback[]> {
    return this.http.get<Feedback[]>(this.apiUrl);
  }

  markAsRead(id: number): Observable<any> {
    return this.http.patch(`${this.apiUrl}/${id}/read`, {});
  }

  deleteFeedback(id: number): Observable<any> {
  return this.http.delete(`${this.apiUrl}/feedbacks/${id}`);
}
}