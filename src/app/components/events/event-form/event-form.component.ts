import { Component, OnInit } from '@angular/core';
import { EventService } from '../../../services/event.service';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';
import { AttendanceService } from '../../../services/attendance.service';
import { UserService } from '../../../services/user.service';

@Component({
  selector: 'app-event-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
  ],
  templateUrl: './event-form.component.html',
  styleUrls: ['./event-form.component.css'],
  providers: [DatePipe],
})
export class EventFormComponent implements OnInit {
  eventTypes: any[] = [];
  participants: any[] = []; 
  selectedParticipants: number[] = [];
  event: any = {
    EventName: '',
    EventTypeID: null,
    Date: '',
    Location: '',
    details: [],
  };

  constructor(
    private eventService: EventService,
    private datePipe: DatePipe,
    private router: Router,
    private userService: UserService,
    private attendanceService: AttendanceService
  ) {}

  ngOnInit(): void {
    this.loadParticipants();
    this.eventService.getEventTypes().subscribe(
      (data: any) => {
        this.eventTypes = data;
      },
      (error) => {
        console.error('Error fetching event types:', error);
      }
    );

    this.addDetail();
  }

  loadParticipants() {
    this.userService.getUsers().subscribe(users => {
      this.participants = users;
    });
  }

  onParticipantSelect(userId: number, isChecked: boolean) {
    if (isChecked) {
      this.selectedParticipants.push(userId);
    } else {
      this.selectedParticipants = this.selectedParticipants.filter(id => id !== userId);
    }
  }

  onFileSelected(event: any, detailIndex: number): void {
    const files = event.target.files;
    if (files && files.length > 0) {
      if (!this.event.details[detailIndex].photos) {
        this.event.details[detailIndex].photos = [];
      }
      if (!this.event.details[detailIndex].photoPreviews) {
        this.event.details[detailIndex].photoPreviews = [];
      }

      this.event.details[detailIndex].photos = [];
      this.event.details[detailIndex].photoPreviews = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];

        this.event.details[detailIndex].photos.push(file);
        const reader = new FileReader();
        reader.onload = (e: any) => {
          this.event.details[detailIndex].photoPreviews.push(e.target.result);
        };
        reader.readAsDataURL(file);
      }
    }
  }

  removePreview(detailIndex: number, previewIndex: number): void {
    this.event.details[detailIndex].photoPreviews.splice(previewIndex, 1);
    this.event.details[detailIndex].photos.splice(previewIndex, 1);
  }

  addDetail(): void {
    this.event.details.push({
      type: '',
      questionText: '',
      activities: '',
      outputs: '',
      movieName: '',
      photos: [],
      photoPreviews: [],
      audienceCount: 0,
      feedback: '',
      workshopName: '', 
      facilitator: '', 
      location: '',
    });
  }

  showWorkshopDetails(eventTypeID: number): boolean {
    return eventTypeID === 4; 
  }

  removeDetail(index: number): void {
    this.event.details.splice(index, 1);
  }

  onSubmit(): void {
    const formattedDate = this.datePipe.transform(
      this.event.Date,
      'yyyy-MM-dd HH:mm:ss'
    );

    const eventData = {
      ...this.event,
      participants: this.selectedParticipants, 
      Date: this.datePipe.transform(this.event.Date, 'yyyy-MM-dd HH:mm:ss')
    };

    console.log('Event Created:', eventData);

    this.eventService.createEvent(eventData).subscribe(
      (response: any) => {
        console.log('Event created successfully!', response);
        this.router.navigate(['/dashboard/events']);
      },
      (error) => {
        console.error('Error creating event:', error);
      }
    );
  }
}
