import { Component } from '@angular/core';
import { AttendanceService } from '../../services/attendance.service';
import { BarcodeScanner } from '@capacitor-community/barcode-scanner';
import { CommonModule} from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-qr-scanner',
  standalone:true,
  imports:[CommonModule,FormsModule],
  templateUrl: './qr-scanner.component.html',
  styleUrls: ['./qr-scanner.component.css']
})
export class QrScannerComponent {
  scanResult: string | null = null;
  isScanning = false;

  constructor(private attendanceService: AttendanceService) {}

  async startScan() {
    this.isScanning = true;
    try {
      const result = await BarcodeScanner.startScan();
      if (result.hasContent) {
        this.scanResult = result.content;
        this.verifyAttendance(result.content);
      }
    } catch (error) {
      console.error('Scan error:', error);
    } finally {
      this.isScanning = false;
    }
  }

  verifyAttendance(qrData: string) {
    this.attendanceService.verifyAttendance(qrData).subscribe({
      next: (response) => {
        alert(`تم تسجيل حضور: ${(response as any).user?.name || 'مستخدم غير معروف'}`);
      },
      error: (error) => {
        alert(`خطأ: ${error.error.error || 'حدث خطأ'}`);
      }
    });
  }
}