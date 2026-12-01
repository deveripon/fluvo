import "server-only";
import { api } from "@/services";

/** The whole syllabus tree for staff tools (editor metadata, syllabus editor, concepts). */
export async function loadSyllabus() {
  const subjects = await api.catalog.allSubjects();
  const chapters = (await Promise.all(subjects.map((s) => api.catalog.chapters(s.id)))).flat();
  const topics = (await Promise.all(chapters.map((ch) => api.catalog.topics(ch.id)))).flat();
  return { subjects, chapters, topics };
}
