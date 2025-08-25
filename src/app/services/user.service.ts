import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private apiUrl = 'http://localhost:8000/api';

  constructor(private http: HttpClient, private AuthService: AuthService) {}

  createMember(memberData: {
    name: string;
    email: string;
    password: string;
  }): Observable<any> {
    const token = this.AuthService.getToken();
    if (!token) {
      throw new Error('No token found');
    }
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.AuthService.getToken()}`,
    });
    return this.http.post(`${this.apiUrl}/create-member`, memberData, {
      headers,
    });
  }

  getUsers(): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.AuthService.getToken()}`,
    });
    return this.http.get(`${this.apiUrl}/users`, { headers });
  }

  deleteUser(userID: number): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.AuthService.getToken()}`,
      Accept: 'application/json',
    });

    return this.http.delete(`${this.apiUrl}/users/${userID}`, { headers }).pipe(
      catchError((error) => {
        console.error('Error deleting user:', error);
        let errorMsg = 'فشل في حذف المستخدم';

        if (
          error.status === 500 &&
          error.error?.error?.includes('Integrity constraint violation')
        ) {
          errorMsg = 'لا يمكن حذف المستخدم بسبب وجود بيانات مرتبطة به';
        }

        return throwError(() => new Error(errorMsg));
      })
    );
  }
}
