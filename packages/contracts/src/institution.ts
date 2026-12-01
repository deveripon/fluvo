import type { ID, ISODate, ISODateTime } from "./common";
import type { ClassLevel } from "./syllabus";

export type InstitutionRole = "owner" | "admin" | "teacher";

export interface Institution {
  id: ID;
  name: string;
  kind: "coaching" | "school";
  area: string;
  district: string;
  photo?: string;
  brandColor?: string;
  customDomain?: string;
  verified: boolean;
  seats: number;
  activeStudents: number;
  pricePerStudent: number;
}

export interface Teacher {
  id: ID;
  name: string;
  avatarSeed: string;
  phone: string;
  role: InstitutionRole;
  subjects: string[];
  batchIds: ID[];
  lastActive: ISODateTime;
}

export interface Batch {
  id: ID;
  name: string;
  classLevel: ClassLevel;
  subjectIds: ID[];
  teacherIds: ID[];
  studentIds: ID[];
  schedule: string;
  joinCode: string;
  startedOn: ISODate;
}

export interface Assignment {
  id: ID;
  batchId: ID;
  title: string;
  questionIds: ID[];
  dueAt: ISODateTime;
  submitted: number;
  averageScore?: number;
  kind: "homework" | "exam";
}

export interface Paper {
  id: ID;
  title: string;
  batchId?: ID;
  classLevel: ClassLevel;
  subjectId: ID;
  questionIds: ID[];
  sets: ("A" | "B" | "C")[];
  minutes: number;
  createdAt: ISODateTime;
  status: "draft" | "ready" | "printed" | "scanned";
}

export interface SeatInvoice {
  id: ID;
  month: string;
  activeStudents: number;
  amount: number;
  status: "paid" | "due" | "overdue";
  issuedAt: ISODateTime;
}
