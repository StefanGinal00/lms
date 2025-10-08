// src/app/services/exam.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Exam } from '../model/Exam';
import { Page } from '../model/Page';
import { CreateExamDto, UpdateExamDto, StudentExamView, GradeDTO, TeacherEvaluationSummary } from '../model/dto';
import { StudentSubjectTotalDTO, ExamLiteDTO } from '../model/dto';

export type CreateEvaluationPayload = {
  subjectId: number;
  type: string;
  date: string;
  maxPoints: number;
};

@Injectable({ providedIn: 'root' })
export class ExamService {
  private apiUrl = environment.apiBaseUrl;
  constructor(private http: HttpClient) {}

  getAllExams(page=0, size=10, sortBy='id', sortDir='asc', filters: { [k: string]: string } = {}) {
    let params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sortBy', sortBy)
      .set('sortDir', sortDir);
    Object.keys(filters).forEach(k => { if (filters[k]) params = params.set(k, filters[k]); });

    return this.http.get<Page<Exam>>(`${this.apiUrl}/exam`, { params, withCredentials: true });
  }

  getMyExams() {
    return this.http.get<StudentExamView[]>(`${this.apiUrl}/exam/my-exams`, { withCredentials: true });
  }

  register(examId: number) {
    return this.http.post(`${this.apiUrl}/exam/register`, { examId }, { withCredentials: true });
  }

  grade(examId: number, dto: GradeDTO) {
    return this.http.post(`${this.apiUrl}/exam/${examId}/grade`, dto, { withCredentials: true });
  }

  getOneExam(id:number){
    return this.http.get<Exam>(`${this.apiUrl}/exam/${id}`,{withCredentials: true});
  }
  addExam(exam: CreateExamDto) {
    return this.http.post<Exam>(`${this.apiUrl}/exam`, exam, { withCredentials: true });
  }
  updateExam(id: number, exam: UpdateExamDto) {
    return this.http.put<Exam>(`${this.apiUrl}/exam/${id}`, exam, { withCredentials: true });
  }
  removeExam(id:number){
    return this.http.delete<Exam>(`${this.apiUrl}/exam/${id}`,{withCredentials: true});
  }

  createEvaluation(req: { subjectId: number; type: string; date: string; maxPoints: number }) {
    return this.http.post<number>('/api/exam/evaluation', req, { withCredentials: true });
  }
  getMySubjectTotal(subjectId: number) {
    return this.http.get<StudentSubjectTotalDTO>(`${this.apiUrl}/exam/my/summary`, {
      params: new HttpParams().set('subjectId', subjectId),
      withCredentials: true
    });
  }

  getTeacherEvaluationBatches(subjectId: number) {
    return this.http.get<any[]>('/api/exam/evaluations', {
      params: { subjectId },
      withCredentials: true
    });
  }

  listTeacherEvaluationBatches(subjectId: number) {
    return this.http.get<TeacherEvaluationSummary[]>(
      `${this.apiUrl}/exam/teacher/evaluations`,
      { params: { subjectId }, withCredentials: true }
    );
  }

  listTeacherEvaluationDetail(subjectId: number, type: string, date: string, page=0, size=10) {
    return this.http.get<Page<Exam>>(
      `${this.apiUrl}/exam/teacher/evaluations/detail`,
      { params: { subjectId, type, date, page, size }, withCredentials: true }
    );
  }

  getTeacherEvaluationDetail(subjectId: number, type: string, date: string, page = 0, size = 10) {
    return this.http.get<any>('/api/exam/evaluations/detail', {
      params: { subjectId, type, date, page, size, sortBy: 'id', sortDir: 'asc' },
      withCredentials: true
    });
  }

  getAllExamsGrade(page=0, size=10, sortBy='id', sortDir='asc', filters: { [k: string]: string } = {}) {
    let params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sortBy', sortBy)
      .set('sortDir', sortDir);
    Object.keys(filters).forEach(k => { if (filters[k]) params = params.set(k, filters[k]); });

    return this.http.get<Page<Exam>>(`${this.apiUrl}/exam/grade`, { params, withCredentials: true });
  }

  getNextExamForSubject(subjectId: number) {
    return this.http.get<ExamLiteDTO | null>(
      `${this.apiUrl}/exam/next`,
      { params: new HttpParams().set('subjectId', subjectId), withCredentials: true }
    );
  }
  
}
