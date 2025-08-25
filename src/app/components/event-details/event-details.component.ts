import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { EventService } from '../../services/event.service';
import { OutputService } from '../../services/output.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { environment } from '../../../environments/environment';
import { HeaderComponent } from '../shared/header/header.component';
import { FooterComponent } from '../shared/footer/footer.component';

@Component({
  selector: 'app-event-details',
  standalone:true,
  imports:[FormsModule,CommonModule,HeaderComponent,FooterComponent],
  templateUrl: './event-details.component.html',
  styleUrls: ['./event-details.component.css']
})
export class EventDetailsComponent implements OnInit {
  event: any;
  outputs: any[] = [];
  isLoading = true;

  constructor(
    private route: ActivatedRoute,
    private eventService: EventService,
    private outputService: OutputService
  ) {}

  ngOnInit(): void {
    const eventId = this.route.snapshot.params['id'];
    
    this.eventService.getEvent(eventId).subscribe({
      next: (event) => {
        this.event = event;
        this.loadOutputs(eventId);
      },
      error: (error) => {
        console.error('Error loading event:', error);
        this.isLoading = false;
      }
    });
  }

  loadOutputs(eventId: string): void {
    this.outputService.getOutputs(Number(eventId)).subscribe({
      next: (outputs) => {
        this.outputs = outputs;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading outputs:', error);
        this.isLoading = false;
      }
    });
  }

  getDetailDisplay(detail: any): string {
    switch(detail.type) {
      case 'whereTurn':
        return `سؤال: ${detail.questionText}`;
      case 'cinemaDay':
        return `فيلم: ${detail.movieName} | الحضور: ${detail.audienceCount}`;
      case 'underTheKitchenRoof':
        return `أنشطة: ${detail.activities} | مخرجات: ${detail.outputs}`;
      case 'workshop':
        return `ورشة: ${detail.workshopName} | ميسر: ${detail.facilitator}`;
      case 'photoGallery':
        return `معرض صور (${detail.photos?.length || 0} صورة)`;
      default:
        return 'تفصيل غير معروف';
    }
  }

  getDetailTypeName(type: string): string {
  const types: {[key: string]: string} = {
    'whereTurn': 'أين الدور',
    'cinemaDay': 'يوم السينما',
    'underTheKitchenRoof': 'تحت سقف المطبخ',
    'workshop': 'ورشة عمل',
  };
  return types[type] || type;
}

getFileUrl(path: string): string {
  return `${environment.apiUrl}/storage/${path}`;
}
}