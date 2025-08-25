import { Injectable } from '@angular/core';
import { HttpClient ,HttpHeaders} from '@angular/common/http';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class AttendanceService {
  private apiUrl = 'http://localhost:8000/api';

  constructor(private http: HttpClient, private authService: AuthService) {}

  verifyAttendance(qrData: string) {
    return this.http.post(`${this.apiUrl}/events/verify-attendance`, {
      qr_data: qrData
    }, {
      headers: new HttpHeaders({
    'Authorization': `Bearer ${this.authService.getToken()}`
  })
    });
  }

  getUserAttendance(userId: number) {
    return this.http.get(`${this.apiUrl}/users/${userId}/attendances`);
  }
}