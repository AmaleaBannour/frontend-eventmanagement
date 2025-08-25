import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MyQrcodesComponent } from './my-qrcodes.component';

describe('MyQrcodesComponent', () => {
  let component: MyQrcodesComponent;
  let fixture: ComponentFixture<MyQrcodesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyQrcodesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MyQrcodesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
