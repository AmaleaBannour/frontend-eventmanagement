import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { NotificationService } from './notification.service';

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  private apiUrl = 'http://localhost:8000/api';

  constructor(
    private http: HttpClient,
    private notificationServies: NotificationService
  ) {}

  private getHeaders() {
    const token = localStorage.getItem('authToken');
    return {
      headers: new HttpHeaders({
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      }),
    };
  }

  assignTask(taskData: any): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${localStorage.getItem('authToken')}`,
      'Content-Type': 'application/json',
    });

    if (!taskData.AssignedTo) {
      return throwError(() => new Error('يجب تحديد عضو لاسناد المهمة إليه'));
    }

    return this.http
      .post(`${this.apiUrl}/tasks/assign`, taskData, { headers })
      .pipe(
        catchError((error) => {
          console.error('تفاصيل خطأ الإسناد:', error);
          console.log('رد الخادم الكامل:', error.error);
          return throwError(
            () => new Error(error.error?.message || 'فشل في إسناد المهمة')
          );
        })
      );
  }

  assignTaskWithReminder(taskData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/assign`, taskData).pipe(
      switchMap((task: any) => {
        const notificationData = {
          user_id: task.assigned_to,
          title: 'مهمة جديدة',
          message: `تم تعيين مهمة "${task.title}" لك`,
          reminder_date: task.due_date,
        };
        return this.notificationServies.createNotification(notificationData);
      })
    );
  }

  updateTask(taskId: number, updateData: any): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${localStorage.getItem('authToken')}`,
      'Content-Type': 'application/json',
    });

    return this.http.put(`${this.apiUrl}/tasks/${taskId}`, updateData, {
      headers,
    });
  }

  getMembers(): Observable<any> {
    return this.http.get(`${this.apiUrl}/users/members`, this.getHeaders());
  }

  getUserTasks(): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${localStorage.getItem('authToken')}`,
    });

    return this.http.get(`${this.apiUrl}/tasks`, { headers });
  }

  getTaskNotifications(userId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${userId}/notifications`);
  }

  sendTaskReminder(taskId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/${taskId}/reminder`, {});
  }
}
