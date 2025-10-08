import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { SubjectService } from '../../services/subject.service';
import { ExamService } from '../../services/exam.service';

type MySubject = { id: number; name: string };

@Component({
  selector: 'app-evaluation-instrument',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatSnackBarModule,
  ],
  templateUrl: './evaluation-instrument.component.html',
  styleUrls: ['./evaluation-instrument.component.css']
})
export class EvaluationInstrumentComponent implements OnInit {
  private fb = inject(FormBuilder);
  private subjectService = inject(SubjectService);
  private examService = inject(ExamService);
  private snack = inject(MatSnackBar);

  form = this.fb.nonNullable.group({
    type: ['', Validators.required],
    maxPoints: this.fb.nonNullable.control<number>(1, [Validators.required, Validators.min(1)]),
    date: this.fb.nonNullable.control<string>('', [Validators.required]) 
  });

  mySubjects: MySubject[] = [];
  selectedSubjectId: number | null = null;

  loading = false;
  error?: string;

  ngOnInit(): void {
    this.loadMySubjects();
  }

  loadMySubjects(): void {
    this.subjectService.getMySubjects().subscribe({
      next: (subs: any) => {
        this.mySubjects = (subs || []).map((s: any) => ({ id: s.id, name: s.name }));
        if (this.mySubjects.length && this.selectedSubjectId == null) {
          this.selectedSubjectId = this.mySubjects[0].id;
        }
      },
      error: (err: any) => this.error = err?.error?.message ?? 'Greška pri učitavanju predmeta'
    });
  }

  subjectName(): string {
    if (!this.selectedSubjectId) return '';
    const s = this.mySubjects.find(m => m.id === this.selectedSubjectId);
    return s?.name ?? '';
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (!this.selectedSubjectId) {
      this.error = 'Izaberi predmet.';
      return;
    }

    const { type, maxPoints, date } = this.form.value as { type: string; maxPoints: number; date: string };

    const d = new Date(date);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const isoDate = `${yyyy}-${mm}-${dd}`;

    const payload = {
      subjectId: this.selectedSubjectId,
      type,
      maxPoints: Number(maxPoints),
      date: isoDate,
    };

    this.loading = true;
    this.examService.createEvaluation(payload).subscribe({
      next: (created: number) => {
        this.loading = false;
        this.snack.open(`Kreirano evaluacija: ${created}`, 'OK', { duration: 3000 });
        this.form.reset({ type: '', maxPoints: 1, date: '' });
      },
      error: (err: any) => {
        this.loading = false;
        this.error = err?.error?.message ?? 'Greška pri kreiranju evaluacije';
      }
    });
  }
}
