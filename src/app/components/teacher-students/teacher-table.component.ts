import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  MatTable, MatTableDataSource, MatColumnDef, MatHeaderRow, MatHeaderRowDef,
  MatRow, MatRowDef, MatCellDef, MatHeaderCell, MatHeaderCellDef, MatCell
} from '@angular/material/table';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { FormsModule } from '@angular/forms';
import { MatFormField } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';

import { TeacherService } from '../../services/teacher.service';
import { SubjectService } from '../../services/subject.service';
import { Student } from '../../model/Student';

type MySubject = { id: number; name: string };

@Component({
  selector: 'app-teacher-students',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormField,
    MatSelectModule,
    MatTable,
    MatPaginator,
    MatHeaderCell,
    MatCell,
    MatHeaderRow,
    MatRow,
    MatColumnDef,
    MatHeaderRowDef,
    MatRowDef,
    MatCellDef,
    MatHeaderCellDef
],
  templateUrl: './teacher-table.component.html',
  styleUrls: ['./teacher-table.component.css']
})
export class TeacherTableComponent {
  subjects: MySubject[] = [];
  selectedSubjectId: number | null = null;

  dataSource = new MatTableDataSource<Student>();
  displayedColumns: string[] = ['name','indexNumber','averageGrade'];
  pageSize = 10;
  pageIndex = 0;
  totalItems = 0;
  loading = false;
  error?: string;

  constructor(
    private teacherService: TeacherService,
    private subjectService: SubjectService
  ) {}

  ngOnInit() {
    this.loadMySubjects();
  }

  loadMySubjects() {
    this.subjectService.getMySubjects().subscribe({
      next: (subs: any) => {
        this.subjects = (subs || []).map((s: any) => ({ id: s.id, name: s.name }));
        if (this.subjects.length && this.selectedSubjectId == null) {
          this.selectedSubjectId = this.subjects[0].id;
          this.getStudents();
        }
      },
      error: err => this.error = err?.error?.message ?? 'Greška pri učitavanju predmeta'
    });
  }

  subjectTitle(): string {
    if (!this.selectedSubjectId) return '';
    const s = this.subjects.find(x => x.id === this.selectedSubjectId);
    return s?.name ?? '';
  }

  onSubjectChange(id: number) {
    this.selectedSubjectId = id;
    this.pageIndex = 0;
    this.getStudents();
  }

  getStudents() {
    if (this.selectedSubjectId == null) return;

    this.loading = true;
    const filters: { [key: string]: string } = { subjectId: String(this.selectedSubjectId) };

    this.teacherService
      .findAllStudentsOnSubject(this.pageIndex, this.pageSize, 'id', 'asc', filters)
      .subscribe({
        next: (data) => {
          this.dataSource.data = data.content;
          this.totalItems = data.totalElements;
          this.loading = false;
        },
        error: (e) => { this.error = e?.error?.message ?? 'Greška pri učitavanju studenata'; this.loading = false; }
      });
  }

  onPageChange(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.getStudents();
  }
}
