import { Component } from '@angular/core';
import { UserService } from '../../services/user.service';
import { Member } from '../../models/member';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-create-member',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterModule],
  templateUrl: './create-member.component.html',
  styleUrls: ['./create-member.component.css'],
})
export class CreateMemberComponent {
  member: Member = new Member('', '', '');
  successMessage: string = '';
  errorMessage: string = '';

  constructor(private userService: UserService) {}

  createMember() {
    this.userService.createMember(this.member).subscribe(
      (response) => {
        this.successMessage = 'تم إنشاء العضو بنجاح!';
        this.errorMessage = '';
        this.member = new Member('', '', '');
      },
      (error) => {
        this.errorMessage = 'حدث خطأ أثناء إنشاء العضو.';
        this.successMessage = '';
      }
    );
  }
}
