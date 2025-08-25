import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { switchMap } from 'rxjs/operators';
import { Observable, of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class VolunteerRequestService {
  private baseUrl = 'http://localhost:8000/api/volunteer-requests';

  constructor(private http: HttpClient) {}

  submitRequest(data: any) {
    return this.http.post(this.baseUrl, data);
  }

  getAllRequests() {
    return this.http.get(this.baseUrl);
  }

  updateStatus(id: number, status: 'accepted' | 'rejected') {
    return this.http.patch(`${this.baseUrl}/${id}/status`, { status }).pipe(
      switchMap((request: any) => {
        if (status === 'accepted') {
          return this.createMemberFromRequest(request);
        }
        return of(request);
      })
    );
  }

createMemberFromRequest(data: any): Observable<any> {
    const randomPassword = this.generateRandomPassword();
    return this.http.post('http://localhost:8000/api/members', {
      ...data,
      password: randomPassword,
      RoleID: 3,
      temporary_password: true
    });
  }
  
  sendCredentialsEmail(email: string, password: string): Observable<any> {
    return this.http.post('http://localhost:8000/api/send-credentials', {
      email,
      password
    });
  }

  private generateRandomPassword(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%';
    let password = '';
    for (let i = 0; i < 10; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  }
}