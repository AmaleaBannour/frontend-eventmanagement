import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { VolunteerRequestService } from './../../../services/volunteer-request.service';
import { CommonModule } from '@angular/common';
import { FormsModule,ReactiveFormsModule  } from '@angular/forms';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { HeaderComponent } from '../../shared/header/header.component';
import { FooterComponent } from '../../shared/footer/footer.component';

@Component({
  selector: 'app-volunteer-request-form',
  standalone:true,
  imports:[CommonModule,FormsModule,ReactiveFormsModule,HeaderComponent,FooterComponent],
  templateUrl: './volunteer-request-form.component.html',
  styleUrls: ['./volunteer-request-form.component.css'],
})
export class VolunteerRequestFormComponent {
  form: FormGroup;
  submitted = false;

  constructor(private fb: FormBuilder, private service: VolunteerRequestService,private router: Router,private snackBar: MatSnackBar) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      age: ['', Validators.required],
      education_level: ['', Validators.required],
      motivation: [''],
      notes: [''],
    });
  }

  submit() {
    if (this.form.invalid) return;
  
    this.service.submitRequest(this.form.value).subscribe({
      next: () => {
        this.snackBar.open('تم إرسال طلبك بنجاح!', 'إغلاق', { duration: 3000 });
        this.router.navigate(['/']);
        this.form.reset();
      },
      error: () => {
        this.snackBar.open('حدث خطأ أثناء إرسال الطلب!', 'إغلاق', { duration: 3000 });
      }
    });
  }
}
