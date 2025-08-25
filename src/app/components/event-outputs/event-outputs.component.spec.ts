import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EventOutputsComponent } from './event-outputs.component';

describe('EventOutputsComponent', () => {
  let component: EventOutputsComponent;
  let fixture: ComponentFixture<EventOutputsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EventOutputsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EventOutputsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
