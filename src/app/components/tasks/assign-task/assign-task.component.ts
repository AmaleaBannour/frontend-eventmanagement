import { Component, OnInit } from '@angular/core';
import { TaskService } from '../../../services/task.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';

interface Member {
  UserID: number;
  name: string;
}

@Component({
  selector: 'app-assign-task',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './assign-task.component.html',
  styleUrls: ['./assign-task.component.css'],
})
export class AssignTaskComponent implements OnInit {
  taskData = {
    TaskName: '',
    AssignedTo: null as number | null,
    Status: 'Pending',
    Recurrence: '',
  };

  members: Member[] = [];

  constructor(private taskService: TaskService, private http: HttpClient) {}

  ngOnInit() {
    this.loadMembers();
  }

  loadMembers() {
    const token = localStorage.getItem('authToken');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    this.http
      .get<any>('http://localhost:8000/api/users/members', { headers })
      .subscribe({
        next: (response) => {
          console.log('استجابة الخادم:', response);
          this.members = response.map((member: any) => ({
            UserID: member.UserID,
            name: member.name,
          }));
        },
        error: (error) => {
          console.error('خطأ في تحميل الأعضاء:', error);
        },
      });
  }

  assignTask() {
    if (this.taskData.AssignedTo === null) {
      alert('يجب اختيار عضو لاسناد المهمة إليه');
      return;
    }

    const taskDataToSend = {
      TaskName: this.taskData.TaskName,
      AssignedTo: this.taskData.AssignedTo,
      Status: this.taskData.Status,
      Recurrence: this.taskData.Recurrence,
    };

    console.log('بيانات الإرسال النهائية:', taskDataToSend);

    this.taskService.assignTask(taskDataToSend).subscribe({
      next: (response) => {
        alert('تم إسناد المهمة بنجاح!');
        this.resetForm();
      },
      error: (error) => {
        console.error('تفاصيل الخطأ:', {
          status: error.status,
          message: error.message,
          response: error.error,
        });

        if (error.error?.errors) {
          const errors = Object.values(error.error.errors).join('\n');
          alert(`أخطاء التحقق:\n${errors}`);
        } else {
          alert(error.error?.message || 'حدث خطأ غير متوقع');
        }
      },
    });
  }

  resetForm() {
    this.taskData = {
      TaskName: '',
      AssignedTo: null,
      Status: 'Pending',
      Recurrence: '',
    };
  }
}
