import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { forkJoin } from 'rxjs';

import { Exam } from '../../model/Exam';
import { ExamService } from '../../services/exam.service';
import { StudentExamView, StudentSubjectTotalDTO } from '../../model/dto';

@Component({
  selector: 'app-exam-table',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ReactiveFormsModule,
    MatTableModule, MatPaginatorModule, MatButtonModule,
    MatFormFieldModule, MatInputModule, MatSelectModule,
    MatOptionModule, MatSnackBarModule
  ],
  templateUrl: './exam-table.component.html',
  styleUrls: ['./exam-table.component.css']
})
export class ExamTableComponent implements OnInit {

  myRows: StudentExamView[] = [];
  studentColumns: string[] = ['subject', 'time', 'status', 'action', 'components', 'grade'];

  subjectsForTotals: { id: number; name: string }[] = [];
  selectedSubjectId?: number;
  total?: StudentSubjectTotalDTO;

  loading = false;
  error?: string;

  dataSource = new MatTableDataSource<Exam>();
  displayedColumns: string[] = ['subject', 'student', 'date', 'grade', 'maxPoints', 'obtainedPoints', 'passed'];
  filters: { [key: string]: string } = {};
  pageSize = 10;
  pageIndex = 0;
  totalItems = 0;

  private snack = inject(MatSnackBar);

  constructor(private examService: ExamService) {}

  ngOnInit() {
    this.loadStudentRows();
  }

  formatComponents(r: any): string {
    const comps = r?.components as { label: string; points: number | null }[] | null | undefined;
    if (!comps || comps.length === 0) return '–';
    return comps.map(c => `${c.label}: ${c.points ?? 0}`).join(' | ');
  }

  private loadStudentRows() {
    this.loading = true;

    forkJoin({
      all: this.examService.getAllExams(0, 100, 'id', 'asc', {}),
      mine: this.examService.getMyExams()
    }).subscribe({
      next: ({ all, mine }) => {
        const mineMap = new Map<number, StudentExamView>();
        (mine ?? []).forEach(m => mineMap.set(m.examId, m));

        this.myRows = (all.content as any[]).map(e => {
          const mineRow = mineMap.get(e.id);
          const components = mineRow?.components ?? null;
          const grade = mineRow?.grade ?? (components
            ? components.reduce((sum, c) => sum + (c.points ?? 0), 0)
            : null);

          return {
            examId: e.id,
            subjectName: e.subject?.name ?? '—',
            examTime: e.date,
            registered: mineRow?.registered ?? false,
            components,
            grade
          } as StudentExamView;
        });

        const m = new Map<number, string>();
        for (const e of all.content as any[]) {
          const sid = e?.subject?.id;
          const sname = e?.subject?.name;
          if (sid && sname) m.set(sid, sname);
        }
        this.subjectsForTotals = Array.from(m.entries()).map(([id, name]) => ({ id, name }));

        this.loading = false;
      },
      error: _ => {
        this.loading = false;
        this.myRows = [];
      }
    });
  }

  isPast(examTime?: string | Date): boolean {
    if (!examTime) return false;
    const d = new Date(examTime);
    return d.getTime() < Date.now();
  }

  takeExam(row: StudentExamView) {
    this.examService.register(row.examId).subscribe({
      next: () => { this.snack.open('Prijava uspešna', 'OK', { duration: 2000 }); this.loadStudentRows(); },
      error: () => this.snack.open('Prijava nije uspela', 'OK', { duration: 2500 })
    });
  }

  loadTotal() {
    this.total = undefined;
    if (!this.selectedSubjectId) return;
    this.examService.getMySubjectTotal(this.selectedSubjectId).subscribe({
      next: dto => this.total = dto
    });
  }

  getExams() {
    this.examService.getAllExams(this.pageIndex, this.pageSize, 'id', 'asc', this.filters)
      .subscribe(page => {
        this.dataSource.data = page.content;
        this.totalItems = page.totalElements;
      });
  }

  onPageChange(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.getExams();
  }
}
