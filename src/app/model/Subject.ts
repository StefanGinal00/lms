import {Course} from "./Course";
import {Teacher} from "./Teacher";
import {Exam} from "./Exam";

export interface Subject{
  id: number;
  name: string;
  syllabus: string;
  ectsPoints: number;
  course: Course;
  teacher: Teacher;
  exams: Exam[];
  course_id: number;
  teacher_id: number;
}
/*
export interface CourseRef { id: number; name: string }
export interface TeacherRef { id: number; firstName: string; lastName: string; title?: string }
export interface FacultyRef { id: number; name: string }
export interface SubjectRef { id: number; name: string }

export interface Subject {
  id: number;
  name: string;
  syllabus: string;
  ectsPoints: number;
  // U listama je dovoljno Ref; u detalju može pun objekat
  course?: CourseRef;
  teacher?: TeacherRef;
  exams?: Exam[];
  course_id?: number;
  teacher_id?: number;
}
*/