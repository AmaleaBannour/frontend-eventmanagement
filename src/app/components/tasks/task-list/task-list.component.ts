import { Component, OnInit } from '@angular/core';
import { TaskService } from '../../../services/task.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../../services/notification.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './task-list.component.html',
  styleUrls: ['./task-list.component.css'],
})
export class TaskListComponent implements OnInit {
  tasks: any[] = [];
  filteredTasks: any[] = [];
  searchTerm: string = '';
  unreadTaskNotifications: number = 0;

  constructor(
    private taskService: TaskService,
    private notificationService: NotificationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadTasks();
  }

  viewTaskNotifications() {
    this.router.navigate(['/dashboard/notifications']);
  }

  loadTaskNotifications() {
    this.notificationService.notifications$.subscribe((notifications) => {
      this.unreadTaskNotifications = notifications.filter(
        (n) => !n.is_read && n.title.includes('مهمة')
      ).length;
    });
  }

  loadTasks() {
    this.taskService.getUserTasks().subscribe({
      next: (tasks) => {
        this.tasks = tasks;
        this.filteredTasks = [...tasks];
      },
      error: (error) => {
        console.error('Error loading tasks:', error);
      },
    });
  }

  setupTaskReminders() {
    const now = new Date();
    const soon = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    this.tasks.forEach((task) => {
      if (new Date(task.due_date) <= soon && task.Status !== 'Completed') {
        this.sendReminderNotification(task);
      }
    });
  }

  sendReminderNotification(task: any) {
    const notificationData = {
      user_id: task.AssignedTo,
      title: 'تذكير بالمهمة',
      message: `المهمة "${task.TaskName}" تقترب من موعدها النهائي`,
      is_read: false,
    };

    this.notificationService.createNotification(notificationData).subscribe({
      next: () => console.log('تم إرسال تذكير المهمة'),
      error: (err) => console.error('فشل إرسال التذكير:', err),
    });
  }

  updateTaskStatus(task: any) {
    this.taskService
      .updateTask(task.TaskID, { Status: task.Status })
      .subscribe({
        next: (updatedTask: any) => {
          console.log('تم تحديث الحالة:', updatedTask);
          if (task.Status === 'Completed') {
            this.sendTaskCompletionNotification(task);
          }
        },
        error: (error: any) => {
          console.error('Error updating task:', error);
          alert('حدث خطأ أثناء تحديث الحالة');
        },
      });
  }
  sortTasks(criteria: string) {
    this.filteredTasks.sort((a, b) => (a[criteria] > b[criteria] ? 1 : -1));
  }

  sendTaskCompletionNotification(task: any) {
    const notificationData = {
      user_id: task.AssignedBy,
      title: 'إكمال المهمة',
      message: `تم إكمال المهمة "${task.TaskName}" من قبل ${task.assigned_to_name}`,
      is_read: false,
    };

    this.notificationService.createNotification(notificationData).subscribe({
      next: () => console.log('تم إرسال إشعار الإكمال'),
      error: (err) => console.error('فشل إرسال إشعار الإكمال:', err),
    });
  }

  filterTasks() {
    if (!this.searchTerm) {
      this.filteredTasks = [...this.tasks];
    } else {
      this.filteredTasks = this.tasks.filter(
        (task) =>
          task.TaskName.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
          task.Status.toLowerCase().includes(this.searchTerm.toLowerCase())
      );
    }
  }
}
