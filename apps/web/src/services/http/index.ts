import type { Api } from "../api/types";
import { createHttpClient, type HttpClientOptions } from "./client";

/**
 * The same repository contracts over the NestJS REST API (/v1). Paths here are the
 * agreed endpoint list for the backend team; swap adapters with NEXT_PUBLIC_API_MODE=http.
 */
export function createHttpApi(options: HttpClientOptions): Api {
  const http = createHttpClient(options);
  const enc = encodeURIComponent;
  return {
    catalog: {
      allSubjects: () => http.get("/v1/subjects/all"),
      subjectsFor: (classLevel, group) => http.get("/v1/subjects", { classLevel, group }),
      subject: (idOrSlug, classLevel) => http.get(`/v1/subjects/${enc(idOrSlug)}`, { classLevel }),
      chapters: (subjectId) => http.get(`/v1/subjects/${enc(subjectId)}/chapters`),
      chapter: (id) => http.get(`/v1/chapters/${enc(id)}`),
      topics: (chapterId) => http.get(`/v1/chapters/${enc(chapterId)}/topics`),
      topic: (id) => http.get(`/v1/topics/${enc(id)}`),
      concept: (id) => http.get(`/v1/concepts/${enc(id)}`),
      concepts: () => http.get("/v1/concepts"),
      chapterSummary: (chapterId) => http.get(`/v1/chapters/${enc(chapterId)}/summary`),
    },
    questions: {
      byIds: (ids) => http.get("/v1/questions", { ids }),
      get: (id) => http.get(`/v1/questions/${enc(id)}`),
      practiceSet: (query) => http.post("/v1/practice/sets", query),
      search: (query) => http.get("/v1/questions/search", { ...query }),
      stemSets: (ids) => http.get("/v1/stem-sets", { ids }),
      similar: (id) => http.get(`/v1/questions/${enc(id)}/similar`),
      count: (query) => http.get("/v1/questions/count", { ...query }),
    },
    progress: {
      mastery: () => http.get("/v1/me/mastery"),
      chapterProgress: (subjectId) => http.get(`/v1/me/progress/subjects/${enc(subjectId)}/chapters`),
      subjectProgress: (subjectIds) => http.get("/v1/me/progress/subjects", { ids: subjectIds }),
      continueWhere: () => http.get("/v1/me/continue"),
      streak: () => http.get("/v1/me/streak"),
      activity: () => http.get("/v1/me/activity"),
      mistakes: () => http.get("/v1/me/mistakes"),
      reviewDue: () => http.get("/v1/me/reviews/due"),
      bookmarks: () => http.get("/v1/me/bookmarks"),
      weakTopics: () => http.get("/v1/me/topics/weak"),
      strongTopics: () => http.get("/v1/me/topics/strong"),
      homework: () => http.get("/v1/me/homework"),
    },
    exams: {
      modelTests: () => http.get("/v1/exams/model"),
      finalTests: () => http.get("/v1/exams/final"),
      exam: (id) => http.get(`/v1/exams/${enc(id)}`),
      liveExams: () => http.get("/v1/live"),
      live: (id) => http.get(`/v1/live/${enc(id)}`),
      merit: (id) => http.get(`/v1/live/${enc(id)}/merit`),
      history: () => http.get("/v1/me/exams"),
      result: (examId) => http.get(`/v1/me/exams/${enc(examId)}/result`),
      saveAnswers: (examId, answers) => http.put(`/v1/exams/${enc(examId)}/answers`, { answers }),
      submit: (examId, answers, events) => http.post(`/v1/exams/${enc(examId)}/submit`, { answers, events }),
      boardPaper: (board, year, subjectId) => http.get(`/v1/boards/${enc(board)}/${year}`, { subjectId }),
    },
    game: {
      badges: () => http.get("/v1/me/badges"),
      league: () => http.get("/v1/me/league"),
      leaderboard: (scope) => http.get(`/v1/leaderboards/${scope}`),
      modes: () => http.get("/v1/play/modes"),
      events: () => http.get("/v1/events"),
    },
    commerce: {
      prices: () => http.get("/v1/plans"),
      entitlements: (plan) => http.get(`/v1/plans/${plan}/entitlements`),
      payments: () => http.get("/v1/me/payments"),
      validateCoupon: (code) => http.get(`/v1/coupons/${enc(code)}`),
    },
    account: {
      findBatch: (code) => http.get(`/v1/batches/by-code/${enc(code)}`),
      session: () => http.get("/v1/me/session"),
      me: () => http.get("/v1/me"),
      guardian: () => http.get("/v1/me/guardian"),
      children: () => http.get("/v1/guardian/children"),
      devices: () => http.get("/v1/me/devices"),
    },
    org: {
      org: () => http.get("/v1/org"),
      teachers: () => http.get("/v1/org/teachers"),
      batches: () => http.get("/v1/org/batches"),
      batch: (id) => http.get(`/v1/org/batches/${enc(id)}`),
      assignments: (batchId) => http.get("/v1/org/assignments", { batchId }),
      papers: () => http.get("/v1/org/papers"),
      paper: (id) => http.get(`/v1/org/papers/${enc(id)}`),
      invoices: () => http.get("/v1/org/invoices"),
      students: () => http.get("/v1/org/students"),
    },
    studio: {
      staff: () => http.get("/v1/studio/staff"),
      reviewQueue: () => http.get("/v1/studio/review"),
      corrections: () => http.get("/v1/studio/corrections"),
      itemStats: () => http.get("/v1/studio/quality/items"),
      coverage: () => http.get("/v1/studio/quality/coverage"),
      imports: () => http.get("/v1/studio/imports"),
      importIssues: (jobId) => http.get(`/v1/studio/imports/${enc(jobId)}/issues`),
      media: () => http.get("/v1/studio/media"),
      editions: () => http.get("/v1/studio/editions"),
      generate: (seedId) => http.post("/v1/studio/generate", { seedId }),
    },
    admin: {
      users: (query) => http.get("/v1/admin/users", { q: query }),
      reconciliation: () => http.get("/v1/admin/payments/reconciliation"),
      liveControl: (examId) => http.get(`/v1/admin/live/${enc(examId)}`),
      liveFlags: (examId) => http.get(`/v1/admin/live/${enc(examId)}/flags`),
      tickets: () => http.get("/v1/admin/support/tickets"),
      macros: () => http.get("/v1/admin/support/macros"),
      audit: () => http.get("/v1/admin/audit"),
    },
  };
}
