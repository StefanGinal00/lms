import { Component } from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from "@angular/forms";
import {UserService} from "../../services/user.service";
import {Router} from "@angular/router";
import {Role} from "../../model/Role";
import {NotificationService} from "../../services/notification.service";
import {MatButton, MatButtonModule} from "@angular/material/button";
import {MatError, MatFormField, MatFormFieldModule, MatLabel, MatSuffix} from "@angular/material/form-field";
import {MatInput, MatInputModule} from "@angular/material/input";
import {formatDate, NgIf} from "@angular/common";
import {MatDatepicker, MatDatepickerInput, MatDatepickerToggle} from "@angular/material/datepicker";
import {HttpClientModule} from "@angular/common/http";
import {MatCardModule} from "@angular/material/card";

@Component({
  selector: 'app-add-notification',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    HttpClientModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    NgIf
  ],
  templateUrl: './add-notification.component.html',
  styleUrl: './add-notification.component.css'
})
export class AddNotificationComponent {
  notificationForm: FormGroup;
  constructor(
    private fb: FormBuilder,
    private notificationService: NotificationService,
    private router: Router,
  ) {
    this.notificationForm = this.fb.group({
      content: ['', [Validators.required]],
      title: ['', [Validators.required]],
      date: [formatDate(new Date(), 'yyyy-MM-dd', 'en'), Validators.required],
      user_id: ['', Validators.required],
      course_id: ['', [Validators.required]]
    });
  }

  onSubmit(): void {
    if (this.notificationForm.invalid) return;

    const v = this.notificationForm.value;
    const notification = {
      content: v.content,
      title: v.title,
      date: v.date,
      user_id: Number(v.user_id),
      course_id: Number(v.course_id)
    };

    this.notificationService.addNotification(notification).subscribe({
      next: () => this.router.navigate(['/universities']),
      error: (e) => console.error('Error adding notification', e)
    });
  }
}
