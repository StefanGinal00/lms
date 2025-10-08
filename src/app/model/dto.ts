export interface CreateExamDto {
  type: string;
  maxPoints: number;
  date: string;
  subject_id: number;
  student_id: number;
}

export interface UpdateExamDto {
  obtainedPoints?: number;
  grade?: number;
  passed?: boolean;
}

export interface CreateEnrollmentDto {
  course_id: number;
  student_id: number;
  year: number;
}

export interface CreateSubjectDto {
  name: string;
  syllabus: string;
  course_id: number;
  teacher_id: number;
  ectsPoints: number;
}

export interface CreateNotificationDto {
  content: string;
  title: string;
  date: string;
  user_id: number;
  course_id: number;
};

export interface StudentExamView {
  examId: number;
  subjectName: string;
  examTime: string;  
  registered: boolean;
  components?: { label: string; points: number | null }[] | null; 
  grade?: number | null;
}

export interface ExamRegistration {
  id: number;
  examId: number;
  studentId: number;
  registeredAt: string;
  status: string; 
}

export interface GradeDTO {
  examId: number;
  studentId: number;
  grade: number; // 5–10
  note?: string;
}

export interface StudentSubjectTotalDTO {
  subjectId: number;
  subjectName: string;
  totalMaxPoints: number;
  totalObtainedPoints: number;
  percentage: number;       // 0–100
  suggestedGrade: number;   // 5–10
}

export type TeacherEvaluationSummary = {
  subjectId: number;
  subjectName: string;
  type: string;
  date: string;   
  maxPoints: number;
  total: number;     
  graded: number;   
};

export interface RegisteredUserOption {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface SubjectDTO {
  id: number;
  name: string;
  syllabus?: string | null;
  ectsPoints?: number | null;

  course?: {
    id: number;
    name: string;
  } | null;

  teacher?: {
    id: number;
    firstName?: string;
    lastName?: string;
  } | null;
}

export type ExamLiteDTO = {
  id: number;
  type: string;
  date: string;
  subjectId: number;
  maxPoints: number;
};