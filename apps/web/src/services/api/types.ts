import type {
  AdminUser,
  IntegrityEvent,
  AuditEntry,
  CorrectionItem,
  GeneratedDraft,
  ImportIssue,
  IntegrityFlag,
  LiveControlStats,
  MediaAsset,
  ReconRow,
  SupportMacro,
  SupportTicket,
  SyllabusEdition,
  Assignment,
  Batch,
  BadgeDef,
  Chapter,
  ClassLevel,
  ConceptCard,
  Coupon,
  CoverageCell,
  Device,
  Entitlements,
  Exam,
  ExamResult,
  Group,
  ID,
  ImportJob,
  Institution,
  ItemStats,
  League,
  LeagueMember,
  LiveExam,
  MeritEntry,
  Paper,
  Payment,
  PlanId,
  PlanPrice,
  Question,
  QuestionTag,
  ReviewItem,
  SeatInvoice,
  SeasonEvent,
  StaffMember,
  StemSet,
  StreakState,
  Student,
  Subject,
  Teacher,
  Topic,
  TopicMastery,
  Board,
  Guardian,
  GameModeDef,
  Bilingual,
} from "@plusmcq/contracts";

/**
 * Repository contracts. The mock adapter implements them from seed data today;
 * the HTTP adapter maps the same calls onto the NestJS REST API (ADR-002).
 * Pages depend only on these interfaces.
 */

/** "set" is an explicit list of questions from the phone: saved questions, a chapter's mistakes or today's review cards. */
export type PracticeMode = "chapter" | "quick" | "tag" | "board" | "weak" | "review" | "mistakes" | "custom" | "daily" | "similar" | "topic" | "set" | "warmup";

export interface PracticeQuery {
  mode: PracticeMode;
  id?: string;
  count?: number;
  version?: "bn" | "en";
  subjectIds?: ID[];
  chapterIds?: ID[];
  tags?: QuestionTag[];
  difficulty?: ("easy" | "medium" | "hard")[];
  boardsOnly?: boolean;
  /** Board and year for board practice (PRC-05). */
  board?: Board;
  year?: number;
  /** Topics for the weak set, weakest first (PRC-06). */
  topicIds?: ID[];
  /** Exact questions for "set", "review" and "mistakes" sets. */
  questionIds?: ID[];
  /** Title for a "set" (e.g. "Saved questions"). */
  title?: Bilingual;
  backHref?: string;
}

export interface PracticeSet {
  title: Bilingual;
  questions: Question[];
  stemSets: StemSet[];
  mode: PracticeMode;
  /** Where to go when the set ends. */
  backHref: string;
}

export interface QuestionSearch {
  text?: string;
  subjectId?: ID;
  chapterId?: ID;
  tag?: QuestionTag;
  board?: Board;
  difficulty?: "easy" | "medium" | "hard";
  verified?: boolean;
  version?: "bn" | "en";
}

export interface ChapterProgress {
  chapterId: ID;
  answered: number;
  correct: number;
  topicsTotal: number;
  topicsStarted: number;
  topicsMastered: number;
  level: TopicMastery["level"];
}

export interface CatalogRepository {
  /** Every subject, for staff tools. */
  allSubjects(): Promise<Subject[]>;
  subjectsFor(classLevel: ClassLevel, group: Group): Promise<Subject[]>;
  subject(idOrSlug: string, classLevel?: ClassLevel): Promise<Subject | undefined>;
  chapters(subjectId: ID): Promise<Chapter[]>;
  chapter(chapterId: ID): Promise<Chapter | undefined>;
  topics(chapterId: ID): Promise<Topic[]>;
  topic(topicId: ID): Promise<Topic | undefined>;
  concept(conceptId: ID): Promise<ConceptCard | undefined>;
  concepts(): Promise<ConceptCard[]>;
  chapterSummary(chapterId: ID): Promise<{ points: Bilingual[]; formulas: string[] } | undefined>;
}

export interface QuestionRepository {
  byIds(ids: ID[]): Promise<Question[]>;
  get(id: ID): Promise<Question | undefined>;
  practiceSet(query: PracticeQuery): Promise<PracticeSet>;
  search(query: QuestionSearch): Promise<Question[]>;
  stemSets(ids: ID[]): Promise<StemSet[]>;
  similar(questionId: ID): Promise<Question | undefined>;
  count(query: QuestionSearch): Promise<number>;
}

export interface ProgressRepository {
  mastery(): Promise<TopicMastery[]>;
  chapterProgress(subjectId: ID): Promise<ChapterProgress[]>;
  subjectProgress(subjectIds: ID[]): Promise<{ subjectId: ID; answered: number; correct: number; coverage: number }[]>;
  continueWhere(): Promise<{ chapterId: ID; topicId: ID; answered: number; of: number; at: string }>;
  streak(): Promise<StreakState>;
  activity(): Promise<{ date: string; questions: number; minutes: number; xp: number }[]>;
  mistakes(): Promise<{ question: Question; choice: number; timesWrong: number; lastWrongAt: string; resolved: boolean }[]>;
  reviewDue(): Promise<Question[]>;
  bookmarks(): Promise<{ question: Question; savedAt: string; note?: string }[]>;
  weakTopics(): Promise<Topic[]>;
  strongTopics(): Promise<Topic[]>;
  /** Homework and tests from the batches the student joined (BAT-02). */
  homework(): Promise<(Assignment & { batchName: string; orgName: string })[]>;
}

/** A batch found by its join code (INS-03). */
export interface BatchInvite {
  orgId: ID;
  orgName: string;
  batchId: ID;
  batchName: string;
  classLevel: ClassLevel;
}

export interface ExamRepository {
  modelTests(): Promise<(Exam & { taken: number; blurb: Bilingual })[]>;
  finalTests(): Promise<(Exam & { set: number })[]>;
  exam(id: ID): Promise<Exam | undefined>;
  liveExams(): Promise<LiveExam[]>;
  live(id: ID): Promise<LiveExam | undefined>;
  merit(id: ID): Promise<{ entries: MeritEntry[]; you?: MeritEntry; participants: number }>;
  history(): Promise<{ exam: Exam; result: ExamResult; at: string }[]>;
  result(examId: ID): Promise<{ exam: Exam; result: ExamResult; at: string } | undefined>;
  boardPaper(board: Board, year: number, subjectId?: ID): Promise<Exam>;
  /** ADR-006: answers are buffered on the phone and flushed in batches, never one request per tap. */
  saveAnswers(examId: ID, answers: SubmittedAnswer[]): Promise<void>;
  submit(examId: ID, answers: SubmittedAnswer[], events: IntegrityEvent[]): Promise<{ accepted: boolean }>;
}

export interface SubmittedAnswer {
  questionId: ID;
  choice: number | null;
  ms: number;
}


export interface GameRepository {
  badges(): Promise<(BadgeDef & { value: number; earnedAt?: string })[]>;
  league(): Promise<League>;
  leaderboard(scope: "class" | "district" | "school" | "friends"): Promise<{ you: number; of: number; members: LeagueMember[] }>;
  modes(): Promise<GameModeDef[]>;
  events(): Promise<SeasonEvent[]>;
}

export interface CommerceRepository {
  prices(): Promise<PlanPrice[]>;
  entitlements(plan: PlanId): Promise<Entitlements>;
  payments(): Promise<Payment[]>;
  validateCoupon(code: string): Promise<Coupon | null>;
}

export interface SessionInfo {
  role: "student" | "guardian" | "teacher" | "staff";
  kind: "demo" | "new";
  /** A new account with no seeded history (screens show their empty states). */
  fresh: boolean;
  createdAt: string;
  consent?: "pending" | "given" | "adult";
  optionalSubjectId?: ID;
  placement?: Record<ID, TopicMastery["level"]>;
  guardianContact?: { phone: string; relation: "mother" | "father" | "other"; requestedAt: string; givenAt?: string };
  referredBy?: string;
}

export interface AccountRepository {
  /** Who is signed in on this phone. */
  session(): Promise<SessionInfo>;
  /** Looks up a batch by the join code a teacher shared. */
  findBatch(code: string): Promise<BatchInvite | undefined>;
  me(): Promise<Student>;
  guardian(): Promise<Guardian>;
  children(): Promise<Student[]>;
  devices(): Promise<Device[]>;
}

/** A student on an institution's roster, with the numbers teachers watch. */
export interface OrgStudent {
  id: ID;
  name: string;
  seed: string;
  batchId: ID;
  phone: string;
  guardianPhone: string;
  accuracy: number;
  answered: number;
  streak: number;
  lastActive: string;
  homeworkDone: number;
  homeworkTotal: number;
  weakChapterId: ID;
  status: "active" | "invited" | "inactive";
}

export interface OrgRepository {
  org(): Promise<Institution>;
  students(): Promise<OrgStudent[]>;
  teachers(): Promise<Teacher[]>;
  batches(): Promise<Batch[]>;
  batch(id: ID): Promise<Batch | undefined>;
  assignments(batchId?: ID): Promise<Assignment[]>;
  papers(): Promise<Paper[]>;
  paper(id: ID): Promise<Paper | undefined>;
  invoices(): Promise<SeatInvoice[]>;
}

export interface StudioRepository {
  staff(): Promise<StaffMember[]>;
  reviewQueue(): Promise<ReviewItem[]>;
  corrections(): Promise<CorrectionItem[]>;
  itemStats(): Promise<ItemStats[]>;
  coverage(): Promise<CoverageCell[]>;
  imports(): Promise<ImportJob[]>;
  importIssues(jobId: ID): Promise<ImportIssue[]>;
  media(): Promise<MediaAsset[]>;
  editions(): Promise<SyllabusEdition[]>;
  /** AIG-01…05: drafts in the style of a verified seed question. */
  generate(seedId: ID): Promise<GeneratedDraft[]>;
}

export interface AdminRepository {
  users(query?: string): Promise<AdminUser[]>;
  reconciliation(): Promise<ReconRow[]>;
  liveControl(examId: ID): Promise<LiveControlStats>;
  liveFlags(examId: ID): Promise<IntegrityFlag[]>;
  tickets(): Promise<SupportTicket[]>;
  macros(): Promise<SupportMacro[]>;
  audit(): Promise<AuditEntry[]>;
}

export interface Api {
  catalog: CatalogRepository;
  questions: QuestionRepository;
  progress: ProgressRepository;
  exams: ExamRepository;
  game: GameRepository;
  commerce: CommerceRepository;
  account: AccountRepository;
  org: OrgRepository;
  studio: StudioRepository;
  admin: AdminRepository;
}
