import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from "@angular/forms";
import { MatDialogActions, MatDialogContent, MatDialogRef, MatDialogTitle } from "@angular/material/dialog";
import { SubjectService } from "../../services/subject.service";
import { TeacherService } from "../../services/teacher.service";

import { CommonModule, NgFor } from '@angular/common';
import { MatButton } from "@angular/material/button";
import { MatFormField, MatLabel } from "@angular/material/form-field";
import { MatInput } from "@angular/material/input";
import { MatSelect } from '@angular/material/select';
import { MatOption } from '@angular/material/core';

import { CreateSubjectDto } from '../../model/dto';
import { Teacher } from '../../model/Teacher';

@Component({
  selector: 'app-add-subject',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ReactiveFormsModule, NgFor,
    MatButton, MatDialogActions, MatDialogContent, MatDialogTitle,
    MatFormField, MatInput, MatLabel, MatSelect, MatOption
  ],
  templateUrl: './add-subject.component.html',
  styleUrl: './add-subject.component.css'
})
export class AddSubjectComponent implements OnInit {
  subjectForm: FormGroup;

  loadingTeachers = false;
  teachers: Teacher[] = [];
  error?: string;

  fullName(t: { firstName?: string | null; lastName?: string | null }): string {
    const parts = [t.firstName ?? '', t.lastName ?? ''].filter(s => !!s.trim());
    return parts.length ? parts.join(' ') : 'N/A';
  }

  constructor(
    private fb: FormBuilder,
    private subjectService: SubjectService,
    private teacherService: TeacherService,
    public dialogRef: MatDialogRef<AddSubjectComponent>,
  ) {
    this.subjectForm = this.fb.group({
      name: ['', [Validators.required]],
      syllabus: ['', [Validators.required]],
      course_id: ['', Validators.required],
      teacher_id: ['', Validators.required],
      ectsPoints: ['', [Validators.required, Validators.min(1)]]
    });
  }

  ngOnInit(): void {
    this.loadTeachers();
  }

  private loadTeachers(): void {
    this.loadingTeachers = true;
    this.teacherService.getAllTeachers(0, 1000, 'id', 'asc', {}).subscribe({
      next: (page) => {
        this.teachers = page?.content ?? [];
        this.loadingTeachers = false;
      },
      error: (e) => {
        console.error(e);
        this.error = 'Ne mogu da učitam listu profesora.';
        this.loadingTeachers = false;
      }
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSave(): void {
    if (this.subjectForm.invalid) return;

    const v = this.subjectForm.value;
    const body = {
      name: v.name,
      syllabus: v.syllabus,
      ectsPoints: Number(v.ectsPoints),
      course:  { id: Number(v.course_id) },
      teacher: { id: Number(v.teacher_id) }
    };

    this.subjectService.addSubject(body as any).subscribe({
      next: () => this.dialogRef.close(this.subjectForm.value),
      error: (e) => console.error('Error creating subject:', e)
    });
  }
}
