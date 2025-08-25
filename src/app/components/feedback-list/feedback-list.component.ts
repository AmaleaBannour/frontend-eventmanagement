import { Component, OnInit } from '@angular/core';
import { FeedbackService } from '../../services/feedback.service';
import { Feedback } from '../../models/feedback';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-feedback-list',
  standalone:true,
  imports:[CommonModule,FormsModule],
  templateUrl: './feedback-list.component.html',
  styleUrls: ['./feedback-list.component.css']
})
export class FeedbackListComponent implements OnInit {
  feedbacks: Feedback[] = [];
  isLoading = true;

  constructor(private feedbackService: FeedbackService) { }

  ngOnInit(): void {
    this.loadFeedbacks();
  }

  loadFeedbacks(): void {
    this.isLoading = true;
    this.feedbackService.getFeedbacks().subscribe(
      (feedbacks) => {
        this.feedbacks = feedbacks;
        this.isLoading = false;
      },
      (error) => {
        console.error('Error loading feedbacks:', error);
        this.isLoading = false;
      }
    );
  }

  markAsRead(feedback: Feedback): void {
    if (feedback.id) {
      this.feedbackService.markAsRead(feedback.id).subscribe(
        () => {
          feedback.is_read = true;
        }
      );
    }
  }

   deleteFeedback(feedback: Feedback): void {
    if (confirm('هل أنت متأكد من حذف هذه الملاحظة؟')) {
      if (feedback.id) {
        this.feedbackService.deleteFeedback(feedback.id).subscribe(
          () => {
            this.feedbacks = this.feedbacks.filter(f => f.id !== feedback.id);
          },
          (error) => {
            console.error('Error deleting feedback:', error);
          }
        );
      }
    }
  }
}