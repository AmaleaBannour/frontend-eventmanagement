import { Component, OnInit } from '@angular/core';
import { UserService } from '../../services/user.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.css'],
})
export class UsersComponent implements OnInit {
  users: any[] = [];
  groupedUsers: any[] = [];
  errorMessage: string = '';
  successMessage: string = '';
  isLoading: boolean = false;

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers() {
    this.userService.getUsers().subscribe(
      (data) => {
        this.users = data;
        this.groupUsersByRole();
      },
      (error) => {
        this.errorMessage = 'حدث خطأ أثناء جلب المستخدمين.';
      }
    );
  }

  groupUsersByRole() {
    const grouped = new Map<string, any[]>();

    this.users.forEach((user) => {
      if (!grouped.has(user.RoleName)) {
        grouped.set(user.RoleName, []);
      }
      grouped.get(user.RoleName)?.push(user);
    });

    this.groupedUsers = Array.from(grouped, ([role, users]) => ({
      role,
      users,
    }));
  }

  deleteUser(userId: number) {
    const confirmDelete = confirm(
      'هل أنت متأكد أنك تريد حذف هذا المستخدم؟ سيتم حذف جميع بياناته المرتبطة أيضاً'
    );

    if (confirmDelete) {
      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';

      this.userService.deleteUser(userId).subscribe({
        next: () => {
          this.users = this.users.filter((user) => user.UserID !== userId);
          this.successMessage = 'تم حذف المستخدم بنجاح';
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Delete error:', error);
          this.errorMessage = error.message;
          this.isLoading = false;
        },
      });
    }
  }
}
