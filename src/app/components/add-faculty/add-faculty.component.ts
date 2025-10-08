import { Component } from '@angular/core';
import {FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators} from "@angular/forms";
import {StudentService} from "../../services/student.service";
import {MatDialogActions, MatDialogContent, MatDialogRef, MatDialogTitle} from "@angular/material/dialog";
import {Role} from "../../model/Role";
import {FacultyService} from "../../services/faculty.service";
import {MatButton} from "@angular/material/button";
import {MatFormField, MatLabel} from "@angular/material/form-field";
import {MatInput} from "@angular/material/input";

@Component({
  selector: 'app-add-faculty',
  standalone: true,
  imports: [
    FormsModule,
    MatButton,
    MatDialogActions,
    MatDialogContent,
    MatDialogTitle,
    MatFormField,
    MatInput,
    MatLabel,
    ReactiveFormsModule
  ],
  templateUrl: './add-faculty.component.html',
  styleUrl: './add-faculty.component.css'
})
export class AddFacultyComponent {
  facultyForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private facultyService: FacultyService,
    public dialogRef: MatDialogRef<AddFacultyComponent>,
  ) {
    this.facultyForm = this.fb.group({
      name: ['', [Validators.required]],
      address: ['', [Validators.required]],
      contactInfo: ['', Validators.required],
      university_id:['', Validators.required]
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSave(): void {
    if (this.facultyForm.invalid) return;

    const v = this.facultyForm.value;
    const payload: any = {
      name: v.name,
      address: v.address,
      contactInfo: v.contactInfo,
      university: { id: Number(v.university_id) } // << KLJUČNO
    };

    this.facultyService.addFaculty(payload).subscribe(
      () => this.dialogRef.close(payload),
      err => console.error('Error creating faculty:', err)
    );
  }
}
