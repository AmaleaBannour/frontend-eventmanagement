import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { QrCodeService } from '../../../services/qr-code.service';
import { AuthService } from '../../../services/auth.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-my-qrcodes',
  standalone:true,
  imports:[FormsModule,CommonModule],
  templateUrl: './my-qrcodes.component.html',
  styleUrls: ['./my-qrcodes.component.scss']
})
export class MyQrcodesComponent implements OnInit {
  qrCodes: any[] = [];
  loading = true;

  constructor(
    private qrService: QrCodeService,
    private auth: AuthService
  ) {}

  ngOnInit() {
    this.loadMemberQRCodes();
  }

  loadMemberQRCodes() {
    this.qrService.getMemberQRCodes(this.auth.currentUserValue.id)
      .subscribe(
        (data: any) => {
          this.qrCodes = data.map((item: any) => ({
            ...item,
            fullUrl: `http://localhost:8000/storage/${item.qr_code_path}`
          }));
          this.loading = false;
        },
        error => {
          console.error('Error loading QR codes:', error);
          this.loading = false;
        }
      );
  }

  downloadQR(url: string) {
    window.open(url, '_blank');
  }
}