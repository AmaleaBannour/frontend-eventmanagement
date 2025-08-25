import { Component } from '@angular/core';
import { FeedbackService } from '../../services/feedback.service';
import { Feedback } from '../../models/feedback';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HeaderComponent } from '../shared/header/header.component';
import { FooterComponent } from '../shared/footer/footer.component';
import { Router } from '@angular/router';

@Component({
  selector: 'app-feedback-form',
  standalone:true,
  imports:[CommonModule,FormsModule,HeaderComponent,FooterComponent],
  templateUrl: './feedback-form.component.html',
  styleUrls: ['./feedback-form.component.css']
})
export class FeedbackFormComponent {
  feedback: Feedback = {
    name: '',
    message: '',
    contact_email: ''
  };
  isSubmitted = false;
  isLoading = false;
  errorMessage = '';

  constructor(private feedbackService: FeedbackService,private router: Router) { }

  onSubmit(): void {
    this.isLoading = true;
    this.feedbackService.submitFeedback(this.feedback).subscribe(
      () => {
        this.isSubmitted = true;
        this.isLoading = false;
      },
      (error) => {
        this.errorMessage = 'حدث خطأ أثناء إرسال الملاحظات. يرجى المحاولة مرة أخرى.';
        this.isLoading = false;
      }
    );
  }

  goToHome(): void {
  this.router.navigate(['/public-home']); 
}
}