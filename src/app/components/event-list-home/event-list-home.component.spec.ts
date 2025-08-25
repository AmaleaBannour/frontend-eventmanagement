import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EventListHomeComponent } from './event-list-home.component';

describe('EventListHomeComponent', () => {
  let component: EventListHomeComponent;
  let fixture: ComponentFixture<EventListHomeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EventListHomeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EventListHomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
