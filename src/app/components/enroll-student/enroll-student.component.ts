// enroll-student.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MatDialogTitle, MatDialogContent, MatDialogActions } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { EnrollmentService } from 'app/services/enrollment.service';
import { SubjectDTO } from 'app/model/dto';

@Component({
  selector: 'app-enroll-student',
  standalone: true,
  templateUrl: './enroll-student.component.html',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogTitle, MatDialogContent, MatDialogActions,
    MatFormFieldModule, MatSelectModule, MatInputModule, MatButtonModule
  ]
})
export class EnrollStudentComponent implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(EnrollmentService);
  dialogRef = inject(MatDialogRef<EnrollStudentComponent>);

  subjects: SubjectDTO[] = [];

  form = this.fb.nonNullable.group({
    subjectId: [0, Validators.required],
    year: [new Date().getFullYear(), Validators.required]
  });

  ngOnInit(): void {
    this.api.getAvailableSubjects(0, 50).subscribe(p => this.subjects = p.content);
  }

  save(): void {
    const v = this.form.value;
    this.api.enrollToSubject(Number(v.subjectId), Number(v.year))
      .subscribe({ next: () => this.dialogRef.close(true) });
  }
}
