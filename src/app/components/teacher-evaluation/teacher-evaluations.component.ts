// src/app/components/teacher-evaluations/teacher-evaluations.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule, ReactiveFormsModule, FormControl } from '@angular/forms';
import { SubjectService } from '../../services/subject.service';
import { ExamService } from '../../services/exam.service';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

type MySubject = { id: number; name: string };
type Batch = {
  subjectId: number; subjectName: string;
  type: string; date: string; maxPoints: number;
  totalCreated: number; gradedCount: number;
};

@Component({
  selector: 'app-teacher-evaluations',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ReactiveFormsModule,
    MatFormFieldModule, MatSelectModule, MatInputModule,
    MatTableModule, MatButtonModule, MatSnackBarModule
  ],
  templateUrl: 'teacher-evaluations.component.html',
  styleUrls: ['./teacher-evaluations.component.css']
})
export class TeacherEvaluationsComponent implements OnInit {
  private subjectService = inject(SubjectService);
  private examService = inject(ExamService);
  private snack = inject(MatSnackBar);

  subjects: MySubject[] = [];
  subjectCtrl = new FormControl<number | null>(null);

  batches: Batch[] = [];
  loadingBatches = false;

  detail: any[] = [];
  loadingDetail = false;
  displayedColumns = ['student', 'index', 'points', 'grade', 'actions'];

  ngOnInit(): void {
    this.subjectService.getMySubjects().subscribe({
      next: (subs: any) => {
        this.subjects = (subs || []).map((s: any) => ({ id: s.id, name: s.name }));
        if (this.subjects.length) {
          this.subjectCtrl.setValue(this.subjects[0].id);
          this.loadBatches();
        }
      }
    });
  }

  subjectName() {
    const id = this.subjectCtrl.value;
    return this.subjects.find(s => s.id === id)?.name ?? '';
  }

  loadBatches() {
    const sid = this.subjectCtrl.value;
    if (!sid) return;
    this.loadingBatches = true;
    this.examService.getTeacherEvaluationBatches(sid).subscribe({
      next: (res: any[]) => { this.batches = res; this.loadingBatches = false; },
      error: () => { this.loadingBatches = false; this.snack.open('Greška pri učitavanju evaluacija', 'OK', { duration: 3000 }); }
    });
  }

  openDetail(b: Batch) {
    this.loadingDetail = true;
    this.examService.getTeacherEvaluationDetail(b.subjectId, b.type, b.date).subscribe({
      next: (page: any) => { this.detail = page.content ?? []; this.loadingDetail = false; },
      error: () => { this.loadingDetail = false; this.snack.open('Greška pri učitavanju liste studenata', 'OK', { duration: 3000 }); }
    });
  }

  saveGrade(row: any) {
    const points = Number(row.obtainedPoints ?? 0);
    const dto: any = { obtainedPoints: points };
    if (row.grade != null) dto.grade = Number(row.grade);
    this.examService.grade(row.id, dto).subscribe({
      next: () => this.snack.open('Sačuvano', 'OK', { duration: 2000 }),
      error: () => this.snack.open('Greška pri čuvanju', 'OK', { duration: 3000 })
    });
  }
}
