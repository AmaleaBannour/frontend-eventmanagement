import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class QrCodeService {
  private apiUrl = 'http://localhost:8000/api';

  constructor(private http: HttpClient) { }

  getMemberQRCodes(userId: number) {
    return this.http.get(`${this.apiUrl}/members/${userId}/qrcodes`);
  }
}