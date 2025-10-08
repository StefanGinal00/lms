import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { Exam } from '../../model/Exam';
import { ExamService } from '../../services/exam.service';
import { GradeDTO } from '../../model/dto';

@Component({
  selector: 'app-grade-exam',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule
  ],
  templateUrl: './grade-exam.component.html',
  styleUrls: ['./grade-exam.component.css']
})
export class GradeExamComponent implements OnInit {
  dataSource = new MatTableDataSource<Exam>();
  displayedColumns: string[] = [
    'subject','student','date','grade','maxPoints','obtainedPoints','passed','actions'
  ];

  filters: { [key: string]: string } = {};
  pageSize = 10;
  pageIndex = 0;
  totalItems = 0;

  grades: Record<string, { grade?: number; note?: string }> = {};

  error?: string;

  constructor(private examService: ExamService) {}

  ngOnInit() {
    this.getExams();
  }

  getExams() {
    this.examService.getAllExamsGrade(
      this.pageIndex,
      this.pageSize,
      'id',
      'asc',
      this.filters
    ).subscribe(data => {
      this.dataSource.data = data.content;
      this.totalItems = data.totalElements;
    });
  }

  onPageChange(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.getExams();
  }

  keyFor(exam: Exam): string {
    const sid = (exam as any)?.student?.id ?? (exam as any)?.studentId;
    return `${exam.id}:${sid}`;
  }

  private ensureEntry(key: string) {
    if (!this.grades[key]) this.grades[key] = {};
    return this.grades[key];
  }

  getGradeForExam(exam: Exam): number | null {
    const k = this.keyFor(exam);
    return this.grades[k]?.grade ?? null;
  }

  setGradeForExam(exam: Exam, value: any): void {
    const k = this.keyFor(exam);
    const num = value === '' || value === null || value === undefined ? undefined : Number(value);
    const entry = this.ensureEntry(k);
    entry.grade = isNaN(num as any) ? undefined : (num as number);
  }

  getNoteForExam(exam: Exam): string {
    const k = this.keyFor(exam);
    return this.grades[k]?.note ?? '';
  }

  setNoteForExam(exam: Exam, value: string): void {
    const k = this.keyFor(exam);
    const entry = this.ensureEntry(k);
    entry.note = value;
  }

  save(exam: Exam) {
    const sid = (exam as any)?.student?.id ?? (exam as any)?.studentId;
    if (!sid) { this.error = 'Nedostaje studentId'; return; }

    const k = this.keyFor(exam);
    const g = this.grades[k];

    if (!g?.grade || g.grade < 5 || g.grade > 10) {
      this.error = 'Unesite ocenu (5–10).';
      return;
    }

    const dto: GradeDTO = {
      examId: exam.id,
      studentId: sid,
      grade: Number(g.grade),
      note: g.note
    };

    this.examService.grade(exam.id, dto).subscribe({
      next: _ => {
        this.error = undefined;
        this.getExams();
      },
      error: err => this.error = err?.error?.message ?? 'Greška'
    });
  }
}
