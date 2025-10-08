// src/app/components/add-student/add-student.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MatDialogActions, MatDialogContent, MatDialogTitle } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { UserService } from '../../services/user.service';
import { StudentService } from '../../services/student.service';
import { RegisteredUserOption } from 'app/model/dto';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-add-student',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogActions, MatDialogContent, MatDialogTitle,
    MatFormFieldModule, MatInputModule, MatButtonModule, MatSelectModule
  ],
  templateUrl: './add-student.component.html',
  styleUrls: ['./add-student.component.css']
})
export class AddStudentComponent implements OnInit {
  private fb = inject(FormBuilder);
  private userService = inject(UserService);
  private studentService = inject(StudentService);
  public dialogRef = inject(MatDialogRef<AddStudentComponent>);

  registered: RegisteredUserOption[] = [];

  form = this.fb.nonNullable.group({
    userId: [0, Validators.required],
    indexNumber: ['', Validators.required],
    enrollmentYear: [new Date().getFullYear(), Validators.required],
    averageGrade: [0, Validators.required],
    ectsPoints: [0, Validators.required],
  });

  ngOnInit(): void {
  this.userService.getRegisteredUsers().subscribe({
    next: list => this.registered = list,
    error: err => {
      console.error('Failed to load registered users', err);
      if (err.status === 401) this.dialogRef.close(); // zatvori modal
    }
  });
}

  onCancel(): void { this.dialogRef.close(); }

  onSave(): void {
    if (this.form.invalid) return;
    const v = this.form.value;
    const payload = {
      userId: Number(v.userId),
      indexNumber: String(v.indexNumber),
      enrollmentYear: Number(v.enrollmentYear),
      averageGrade: Number(v.averageGrade),
      ectsPoints: Number(v.ectsPoints)
    };
    this.studentService.promoteRegistered(payload).subscribe({
      next: dto => this.dialogRef.close(dto),
      error: e => console.error('Error promoting:', e)
    });
  }
}
