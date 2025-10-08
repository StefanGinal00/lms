import { Component } from '@angular/core';
import {
  MatCell, MatCellDef, MatColumnDef, MatHeaderCell, MatHeaderCellDef,
  MatHeaderRow, MatHeaderRowDef, MatRow, MatRowDef, MatTable, MatTableDataSource
} from "@angular/material/table";
import { MatPaginator, PageEvent } from "@angular/material/paginator";
import { MatDialog } from '@angular/material/dialog';
import { MatButton } from '@angular/material/button';

import { ReactiveFormsModule } from "@angular/forms";
import { Enrollment } from "../../model/Enrollment";
import { EnrollmentService } from "../../services/enrollment.service";
import { ExamService } from "../../services/exam.service";
import { ExamLiteDTO } from "../../model/dto";
import { EnrollStudentComponent } from '../enroll-student/enroll-student.component';
import { TakeExamDialogComponent } from '../take-exam-dialog/take-exam-dialog.component';

@Component({
  selector: 'app-enrollments-table',
  standalone: true,
  imports: [
    MatCell, MatCellDef, MatColumnDef, MatHeaderCell, MatHeaderRow, MatHeaderRowDef,
    MatPaginator, MatRow, MatRowDef, MatTable, ReactiveFormsModule, MatHeaderCellDef,
    MatButton
  ],
  templateUrl: './enrollments-table.component.html',
  styleUrl: './enrollments-table.component.css'
})
export class EnrollmentsTableComponent {
  dataSource = new MatTableDataSource<Enrollment>();
  displayedColumns: string[] = ['course','year','actions'];
  filters: { [key: string]: string } = {};
  pageSize = 10;
  pageIndex = 0;
  totalItems = 0;

  nextExamBySubjectId: Record<number, ExamLiteDTO> = {};

  constructor(
    private dialog: MatDialog,
    private enrollSvc: EnrollmentService,
    private examSvc: ExamService
  ) {}

  ngOnInit() { this.getEnrollments(); }

  private subjectIdOf(row: any): number | null {
    return row?.subject?.id ?? row?.course?.subjectId ?? null;
  }

  private loadNextExams(rows: Enrollment[]) {
    rows.forEach(r => {
      const sid = this.subjectIdOf(r);
      if (!sid) return;
      this.examSvc.getNextExamForSubject(sid).subscribe(ev => {
        if (ev) this.nextExamBySubjectId[sid] = ev;
      });
    });
  }

  private getEnrollments() {
    this.enrollSvc.getAllEnrollments(this.pageIndex, this.pageSize, 'id', 'asc', this.filters)
      .subscribe(data => {
        this.dataSource.data = data.content;
        this.totalItems = data.totalElements;
        this.loadNextExams(data.content);
      });
  }

  reload() { this.getEnrollments(); }

  openEnrollDialog() {
    const ref = this.dialog.open(EnrollStudentComponent, { width: '520px' });
    ref.afterClosed().subscribe(ok => { if (ok) this.reload(); });
  }

  takeExam(row: any) {
    const sid = this.subjectIdOf(row);
    if (!sid) return;
    const ev = this.nextExamBySubjectId[sid];
    if (!ev) return;

    const ref = this.dialog.open(TakeExamDialogComponent, { width: '360px' });
    ref.afterClosed().subscribe(ok => {
      if (!ok) return;
      this.examSvc.register(ev.id).subscribe(() => this.reload());
    });
  }

  onPageChange(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.getEnrollments();
  }

  getNextExam(row: Enrollment) {
    const sid = this.subjectIdOf(row);
    return sid ? this.nextExamBySubjectId[sid] ?? null : null;
  }
}
