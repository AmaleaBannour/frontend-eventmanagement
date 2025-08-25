import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { EventService } from '../../../services/event.service';
import { MatCardModule } from '@angular/material/card';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-event-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatTableModule,
    MatSnackBarModule,
  ],
  templateUrl: './event-list.component.html',
  styleUrls: ['./event-list.component.css'],
})
export class EventListComponent implements OnInit {
  events: any[] = [];
  isLoading = false;
  displayedColumns: string[] = ['EventName', 'EventType', 'Date', 'Location'];

  constructor(
    private eventService: EventService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.eventService.getEvents().subscribe((data: any) => {
      this.events = data;
    });
    this.eventService.getEventTypes().subscribe((data: any) => {
      console.log(data);
    });
  }
  loadEvents(): void {
    this.eventService.getEvents().subscribe((data: any) => {
      this.events = data;
    });
  }

  deleteEvent(id: number): void {
    if (confirm('هل أنت متأكد من رغبتك في حذف هذا الحدث؟')) {
      this.isLoading = true;
      this.eventService.deleteEvent(id).subscribe({
        next: () => {
          this.snackBar.open('تم حذف الحدث بنجاح', 'إغلاق', {
            duration: 3000,
          });
          this.loadEvents(); 
        },
        error: (err) => {
          console.error(err);
          this.snackBar.open('فشل في حذف الحدث', 'إغلاق', {
            duration: 3000,
          });
        },
        complete: () => {
          this.isLoading = false;
        },
      });
    }
  }
}
