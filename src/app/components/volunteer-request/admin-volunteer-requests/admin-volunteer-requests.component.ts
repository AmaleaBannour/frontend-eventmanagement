import { Component, OnInit } from '@angular/core';
import { VolunteerRequestService } from './../../../services/volunteer-request.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  selector: 'app-admin-volunteer-requests',
  templateUrl: './admin-volunteer-requests.component.html',
  styleUrls: ['./admin-volunteer-requests.component.css']
})
export class AdminVolunteerRequestsComponent implements OnInit {
  pendingRequests: any[] = [];
  processedRequests: any[] = [];
  isLoading = true;

  constructor(
    private service: VolunteerRequestService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    this.loadRequests();
  }

  loadRequests() {
    this.isLoading = true;
    this.service.getAllRequests().subscribe({
      next: (res: any) => {
        this.organizeRequests(res);
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading requests:', err);
        this.snackBar.open('حدث خطأ في تحميل الطلبات', 'إغلاق', {duration: 3000});
        this.isLoading = false;
      }
    });
  }

  organizeRequests(requests: any[]) {
    this.pendingRequests = requests.filter(r => r.status === 'pending');
    this.processedRequests = requests.filter(r => r.status !== 'pending');
  }

  handleStatus(request: any, status: 'accepted' | 'rejected') {
    this.service.updateStatus(request.id, status).subscribe({
      next: () => {
        if (status === 'accepted') {
          this.handleAcceptedRequest(request);
        } else {
          this.snackBar.open('تم رفض الطلب بنجاح', 'إغلاق', {duration: 3000});
        }
        this.loadRequests(); 
      },
      error: (err) => {
        console.error('Error updating status:', err);
        this.snackBar.open('حدث خطأ أثناء تحديث حالة الطلب', 'إغلاق', {duration: 3000});
      }
    });
  }

  private handleAcceptedRequest(request: any) {
    this.service.createMemberFromRequest({
      name: request.name,
      email: request.email
    }).subscribe({
      next: () => {
        this.service.sendCredentialsEmail(request.email, this.generateTempPassword())
          .subscribe({
            next: () => {
              this.snackBar.open('تم قبول الطلب وإرسال بيانات الدخول', 'إغلاق', {duration: 5000});
            },
            error: (emailErr) => {
              console.error('Error sending email:', emailErr);
              this.snackBar.open('تم إنشاء العضو ولكن لم يتم إرسال البريد', 'إغلاق', {duration: 5000});
            }
          });
      },
      error: (err) => {
        console.error('Error creating member:', err);
        this.snackBar.open('حدث خطأ أثناء إنشاء العضو', 'إغلاق', {duration: 3000});
      }
    });
  }

  private generateTempPassword(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    let password = '';
    for (let i = 0; i < 10; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  }
}