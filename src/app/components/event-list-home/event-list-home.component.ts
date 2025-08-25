import { Component, OnInit } from '@angular/core';
import { EventService } from '../../services/event.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HeaderComponent } from '../shared/header/header.component';
import { FooterComponent } from '../shared/footer/footer.component';


@Component({
  selector: 'app-events-list',
  standalone:true,
  imports:[FormsModule,CommonModule,RouterModule,HeaderComponent,FooterComponent],
  templateUrl: './event-list-home.component.html',
  styleUrls: ['./event-list-home.component.css']
})
export class EventsListComponent implements OnInit {
  events: any[] = [];
  filteredEvents: any[] = [];
  currentFilter: string = 'all';
  eventTypes: any[] = [];
  isLoadingTypes = false;

  constructor(
    private eventService: EventService,
  ) { }

  ngOnInit(): void {
    this.loadEventTypes();
    this.loadEvents();
  }

   loadEventTypes(): void {
    this.isLoadingTypes = true;
    this.eventService.getEventTypes().subscribe({
      next: (response) => {
        this.eventTypes = response.data || [];
        this.isLoadingTypes = false;
      },
      error: () => {
        this.isLoadingTypes = false;
      }
    });
  }

  loadEvents(): void {
  this.eventService.getEvents().subscribe({
    next: (response) => {
      console.log('استجابة API:', response); 
      
      const eventsData = response.data ? response.data : response;
      
      if (eventsData && Array.isArray(eventsData)) {
        this.events = this.classifyEvents(eventsData);
        this.filterEvents('all');
      } else {
        console.warn('بيانات الفعاليات غير صالحة:', eventsData);
        this.events = [];
      }
    },
    error: (error) => {
      console.error('حدث خطأ:', error);
      this.events = [];
    }
  });
}

classifyEvents(events: any[]): any[] {

  if (!events || !Array.isArray(events)) {
    return [];
  }

  const now = new Date();
  return events.map(event => {
   
    if (!event.Date) {
      event.status = 'unknown';
      return event;
    }

    const eventDate = new Date(event.Date);
    
    if (eventDate < now) {
      event.status = 'past';
    } else if (eventDate.toDateString() === now.toDateString()) {
      event.status = 'current';
    } else {
      event.status = 'upcoming';
    }
    
    return event;
  });
}

  filterEvents(type: string): void {
    this.currentFilter = type;
    
    if (type === 'all') {
      this.filteredEvents = [...this.events];
    } else {
      this.filteredEvents = this.events.filter(e => e.status === type);
    }
  }

  getEventTypeName(typeId: number): string {
    if (!this.eventTypes || !Array.isArray(this.eventTypes)) {
      return 'غير معروف';
    }
    
    const type = this.eventTypes.find(t => t.EventTypeID === typeId);
    return type ? type.EventTypeName : 'غير معروف';
  }

 getDetailTypeName(type: string): string {
  const types: { [key: string]: string } = {
    'whereTurn': 'أين الدور',
    'cinemaDay': 'يوم السينما',
    'underTheKitchenRoof': 'تحت سقف المطبخ',
    'workshop': 'ورشة عمل',
    'photoGallery': 'معرض الصور'
  };
  
  return types[type] || type;
}
}