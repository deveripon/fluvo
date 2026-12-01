import type { ClassLevel, Subject } from "@plusmcq/contracts";

/**
 * Subjects per class, with the real 2026 NCTB textbook cover for each.
 * Covers come from the official PDFs on the NCTB/a2i government drive (see /credits).
 */
const S = (s: Subject) => s;

export const SUBJECTS: Subject[] = [
  // ---------- Class 9–10 (SSC), Bangla version ----------
  S({ id: "c910-bangla-1", slug: "bangla-1", name: { bn: "বাংলা প্রথম পত্র", en: "Bangla 1st paper" }, groups: "all", classes: [9, 10], paper: 1, cover: "/covers/c910-bangla-1.webp", mcqMarks: 30, tone: "rose", icon: "book-open" }),
  S({ id: "c910-bangla-2", slug: "bangla-2", name: { bn: "বাংলা দ্বিতীয় পত্র", en: "Bangla 2nd paper" }, groups: "all", classes: [9, 10], paper: 2, cover: "/covers/c910-bangla-2.webp", mcqMarks: 30, tone: "rose", icon: "spell-check" }),
  S({ id: "c910-english-1", slug: "english-1", name: { bn: "ইংরেজি প্রথম পত্র", en: "English 1st paper" }, groups: "all", classes: [9, 10], paper: 1, cover: "/covers/c910-english-1.webp", mcqMarks: 0, tone: "lagoon", icon: "languages" }),
  S({ id: "c910-english-2", slug: "english-2", name: { bn: "ইংরেজি দ্বিতীয় পত্র", en: "English 2nd paper" }, groups: "all", classes: [9, 10], paper: 2, cover: "/covers/c910-english-2.webp", mcqMarks: 0, tone: "lagoon", icon: "whole-word" }),
  S({ id: "c910-math", slug: "math", name: { bn: "গণিত", en: "Mathematics" }, groups: "all", classes: [9, 10], cover: "/covers/c910-math.webp", coverEn: "/covers/c910-en-math.webp", mcqMarks: 30, tone: "marigold", icon: "sigma" }),
  S({ id: "c910-physics", slug: "physics", name: { bn: "পদার্থবিজ্ঞান", en: "Physics" }, groups: ["science"], classes: [9, 10], cover: "/covers/c910-physics.webp", coverEn: "/covers/c910-en-physics.webp", mcqMarks: 25, tone: "lagoon", icon: "atom" }),
  S({ id: "c910-chemistry", slug: "chemistry", name: { bn: "রসায়ন", en: "Chemistry" }, groups: ["science"], classes: [9, 10], cover: "/covers/c910-chemistry.webp", coverEn: "/covers/c910-en-chemistry.webp", mcqMarks: 25, tone: "coral", icon: "flask-conical" }),
  S({ id: "c910-biology", slug: "biology", name: { bn: "জীববিজ্ঞান", en: "Biology" }, groups: ["science"], classes: [9, 10], cover: "/covers/c910-biology.webp", coverEn: "/covers/c910-en-biology.webp", mcqMarks: 25, tone: "brand", icon: "leaf" }),
  S({ id: "c910-higher-math", slug: "higher-math", name: { bn: "উচ্চতর গণিত", en: "Higher Mathematics" }, groups: ["science"], classes: [9, 10], cover: "/covers/c910-higher-math.webp", coverEn: "/covers/c910-en-higher-math.webp", mcqMarks: 25, tone: "marigold", icon: "function-square" }),
  S({ id: "c910-ict", slug: "ict", name: { bn: "তথ্য ও যোগাযোগ প্রযুক্তি", en: "ICT" }, groups: "all", classes: [9, 10], cover: "/covers/c910-ict.webp", coverEn: "/covers/c910-en-ict.webp", mcqMarks: 25, tone: "lagoon", icon: "cpu" }),
  S({ id: "c910-bgs", slug: "bgs", name: { bn: "বাংলাদেশ ও বিশ্বপরিচয়", en: "Bangladesh and Global Studies" }, groups: ["science"], classes: [9, 10], cover: "/covers/c910-bgs.webp", coverEn: "/covers/c910-en-bgs.webp", mcqMarks: 30, tone: "brand", icon: "globe" }),
  S({ id: "c910-science", slug: "science", name: { bn: "বিজ্ঞান", en: "General Science" }, groups: ["business", "humanities"], classes: [9, 10], cover: "/covers/c910-science.webp", mcqMarks: 25, tone: "brand", icon: "microscope" }),
  S({ id: "c910-islam", slug: "islam", name: { bn: "ইসলাম ও নৈতিক শিক্ষা", en: "Islam and Moral Education" }, groups: "all", classes: [9, 10], cover: "/covers/c910-islam.webp", mcqMarks: 30, tone: "neutral", icon: "moon-star" }),
  S({ id: "c910-accounting", slug: "accounting", name: { bn: "হিসাববিজ্ঞান", en: "Accounting" }, groups: ["business"], classes: [9, 10], cover: "/covers/c910-accounting.webp", mcqMarks: 30, tone: "marigold", icon: "calculator" }),
  S({ id: "c910-business", slug: "business", name: { bn: "ব্যবসায় উদ্যোগ", en: "Business Entrepreneurship" }, groups: ["business"], classes: [9, 10], cover: "/covers/c910-business.webp", mcqMarks: 30, tone: "rose", icon: "briefcase" }),
  S({ id: "c910-finance", slug: "finance", name: { bn: "ফিন্যান্স ও ব্যাংকিং", en: "Finance and Banking" }, groups: ["business"], classes: [9, 10], cover: "/covers/c910-finance.webp", mcqMarks: 30, tone: "brand", icon: "landmark" }),
  S({ id: "c910-geography", slug: "geography", name: { bn: "ভূগোল ও পরিবেশ", en: "Geography and Environment" }, groups: ["humanities"], classes: [9, 10], cover: "/covers/c910-geography.webp", mcqMarks: 30, tone: "lagoon", icon: "map" }),
  S({ id: "c910-economics", slug: "economics", name: { bn: "অর্থনীতি", en: "Economics" }, groups: ["humanities"], classes: [9, 10], cover: "/covers/c910-economics.webp", mcqMarks: 30, tone: "marigold", icon: "trending-up" }),
  S({ id: "c910-civics", slug: "civics", name: { bn: "পৌরনীতি ও নাগরিকতা", en: "Civics and Citizenship" }, groups: ["humanities"], classes: [9, 10], cover: "/covers/c910-civics.webp", mcqMarks: 30, tone: "rose", icon: "scale" }),
  S({ id: "c910-history", slug: "history", name: { bn: "বাংলাদেশের ইতিহাস ও বিশ্বসভ্যতা", en: "History of Bangladesh and World Civilisation" }, groups: ["humanities"], classes: [9, 10], cover: "/covers/c910-history.webp", mcqMarks: 30, tone: "coral", icon: "landmark" }),

  // ---------- Class 8 ----------
  S({ id: "c8-bangla", slug: "bangla", name: { bn: "সাহিত্য-কণিকা", en: "Bangla (Sahitya-Kanika)" }, groups: "all", classes: [8], cover: "/covers/c8-bangla.webp", mcqMarks: 30, tone: "rose", icon: "book-open" }),
  S({ id: "c8-bangla-2", slug: "bangla-grammar", name: { bn: "বাংলা ব্যাকরণ ও নির্মিতি", en: "Bangla Grammar" }, groups: "all", classes: [8], cover: "/covers/c8-bangla-2.webp", mcqMarks: 30, tone: "rose", icon: "spell-check" }),
  S({ id: "c8-english", slug: "english", name: { bn: "ইংরেজি", en: "English for Today" }, groups: "all", classes: [8], cover: "/covers/c8-english.webp", mcqMarks: 0, tone: "lagoon", icon: "languages" }),
  S({ id: "c8-math", slug: "math", name: { bn: "গণিত", en: "Mathematics" }, groups: "all", classes: [8], cover: "/covers/c8-math.webp", mcqMarks: 30, tone: "marigold", icon: "sigma" }),
  S({ id: "c8-science", slug: "science", name: { bn: "বিজ্ঞান", en: "Science" }, groups: "all", classes: [8], cover: "/covers/c8-science.webp", mcqMarks: 30, tone: "brand", icon: "microscope" }),
  S({ id: "c8-bgs", slug: "bgs", name: { bn: "বাংলাদেশ ও বিশ্বপরিচয়", en: "Bangladesh and Global Studies" }, groups: "all", classes: [8], cover: "/covers/c8-bgs.webp", mcqMarks: 30, tone: "brand", icon: "globe" }),
  S({ id: "c8-ict", slug: "ict", name: { bn: "তথ্য ও যোগাযোগ প্রযুক্তি", en: "ICT" }, groups: "all", classes: [8], cover: "/covers/c8-ict.webp", mcqMarks: 25, tone: "lagoon", icon: "cpu" }),

  // ---------- Class 7 ----------
  S({ id: "c7-bangla", slug: "bangla", name: { bn: "সপ্তবর্ণা", en: "Bangla (Saptabarna)" }, groups: "all", classes: [7], cover: "/covers/c7-bangla.webp", mcqMarks: 30, tone: "rose", icon: "book-open" }),
  S({ id: "c7-english", slug: "english", name: { bn: "ইংরেজি", en: "English for Today" }, groups: "all", classes: [7], cover: "/covers/c7-english.webp", mcqMarks: 0, tone: "lagoon", icon: "languages" }),
  S({ id: "c7-math", slug: "math", name: { bn: "গণিত", en: "Mathematics" }, groups: "all", classes: [7], cover: "/covers/c7-math.webp", mcqMarks: 30, tone: "marigold", icon: "sigma" }),
  S({ id: "c7-science", slug: "science", name: { bn: "বিজ্ঞান", en: "Science" }, groups: "all", classes: [7], cover: "/covers/c7-science.webp", mcqMarks: 30, tone: "brand", icon: "microscope" }),
  S({ id: "c7-bgs", slug: "bgs", name: { bn: "বাংলাদেশ ও বিশ্বপরিচয়", en: "Bangladesh and Global Studies" }, groups: "all", classes: [7], cover: "/covers/c7-bgs.webp", mcqMarks: 30, tone: "brand", icon: "globe" }),
  S({ id: "c7-ict", slug: "ict", name: { bn: "তথ্য ও যোগাযোগ প্রযুক্তি", en: "ICT" }, groups: "all", classes: [7], cover: "/covers/c7-ict.webp", mcqMarks: 25, tone: "lagoon", icon: "cpu" }),

  // ---------- Class 6 ----------
  S({ id: "c6-bangla", slug: "bangla", name: { bn: "চারুপাঠ", en: "Bangla (Charupath)" }, groups: "all", classes: [6], cover: "/covers/c6-bangla.webp", mcqMarks: 30, tone: "rose", icon: "book-open" }),
  S({ id: "c6-english", slug: "english", name: { bn: "ইংরেজি", en: "English for Today" }, groups: "all", classes: [6], cover: "/covers/c6-english.webp", mcqMarks: 0, tone: "lagoon", icon: "languages" }),
  S({ id: "c6-math", slug: "math", name: { bn: "গণিত", en: "Mathematics" }, groups: "all", classes: [6], cover: "/covers/c6-math.webp", mcqMarks: 30, tone: "marigold", icon: "sigma" }),
  S({ id: "c6-science", slug: "science", name: { bn: "বিজ্ঞান", en: "Science" }, groups: "all", classes: [6], cover: "/covers/c6-science.webp", mcqMarks: 30, tone: "brand", icon: "microscope" }),
  S({ id: "c6-bgs", slug: "bgs", name: { bn: "বাংলাদেশ ও বিশ্বপরিচয়", en: "Bangladesh and Global Studies" }, groups: "all", classes: [6], cover: "/covers/c6-bgs.webp", mcqMarks: 30, tone: "brand", icon: "globe" }),
  S({ id: "c6-ict", slug: "ict", name: { bn: "তথ্য ও যোগাযোগ প্রযুক্তি", en: "ICT" }, groups: "all", classes: [6], cover: "/covers/c6-ict.webp", mcqMarks: 25, tone: "lagoon", icon: "cpu" }),

  // ---------- Class 5 (primary scholarship) ----------
  S({ id: "c5-bangla", slug: "bangla", name: { bn: "আমার বাংলা বই", en: "Amar Bangla Boi" }, groups: "all", classes: [5], cover: "/covers/c5-bangla.webp", mcqMarks: 0, tone: "rose", icon: "book-open" }),
  S({ id: "c5-english", slug: "english", name: { bn: "ইংরেজি", en: "English for Today" }, groups: "all", classes: [5], cover: "/covers/c5-english.webp", mcqMarks: 0, tone: "lagoon", icon: "languages" }),
  S({ id: "c5-math", slug: "math", name: { bn: "প্রাথমিক গণিত", en: "Elementary Mathematics" }, groups: "all", classes: [5], cover: "/covers/c5-math.webp", mcqMarks: 0, tone: "marigold", icon: "sigma" }),
  S({ id: "c5-science", slug: "science", name: { bn: "প্রাথমিক বিজ্ঞান", en: "Elementary Science" }, groups: "all", classes: [5], cover: "/covers/c5-science.webp", mcqMarks: 0, tone: "brand", icon: "microscope" }),
  S({ id: "c5-bgs", slug: "bgs", name: { bn: "বাংলাদেশ ও বিশ্বপরিচয়", en: "Bangladesh and Global Studies" }, groups: "all", classes: [5], cover: "/covers/c5-bgs.webp", mcqMarks: 0, tone: "brand", icon: "globe" }),

  // ---------- Class 11–12 (HSC) ----------
  S({ id: "hsc-bangla", slug: "bangla", name: { bn: "বাংলা প্রথম পত্র", en: "Bangla 1st paper" }, groups: "all", classes: [11, 12], cover: "/covers/hsc-bangla.webp", mcqMarks: 30, tone: "rose", icon: "book-open" }),
  S({ id: "hsc-english", slug: "english", name: { bn: "ইংরেজি", en: "English for Today" }, groups: "all", classes: [11, 12], cover: "/covers/hsc-english.webp", mcqMarks: 0, tone: "lagoon", icon: "languages" }),
  S({ id: "hsc-ict", slug: "ict", name: { bn: "তথ্য ও যোগাযোগ প্রযুক্তি", en: "ICT" }, groups: "all", classes: [11, 12], cover: "/covers/hsc-ict.webp", mcqMarks: 25, tone: "lagoon", icon: "cpu" }),
  S({ id: "hsc-physics", slug: "physics", name: { bn: "পদার্থবিজ্ঞান", en: "Physics" }, groups: ["science"], classes: [11, 12], cover: "/covers/hsc-physics.webp", mcqMarks: 25, tone: "lagoon", icon: "atom" }),
  S({ id: "hsc-chemistry", slug: "chemistry", name: { bn: "রসায়ন", en: "Chemistry" }, groups: ["science"], classes: [11, 12], cover: "/covers/hsc-chemistry.webp", mcqMarks: 25, tone: "coral", icon: "flask-conical" }),
  S({ id: "hsc-biology", slug: "biology", name: { bn: "জীববিজ্ঞান", en: "Biology" }, groups: ["science"], classes: [11, 12], cover: "/covers/hsc-biology.webp", mcqMarks: 25, tone: "brand", icon: "leaf" }),
  S({ id: "hsc-higher-math", slug: "higher-math", name: { bn: "উচ্চতর গণিত", en: "Higher Mathematics" }, groups: ["science"], classes: [11, 12], cover: "/covers/hsc-higher-math.webp", mcqMarks: 25, tone: "marigold", icon: "function-square" }),
  S({ id: "hsc-accounting", slug: "accounting", name: { bn: "হিসাববিজ্ঞান", en: "Accounting" }, groups: ["business"], classes: [11, 12], cover: "/covers/hsc-accounting.webp", mcqMarks: 25, tone: "marigold", icon: "calculator" }),
  S({ id: "hsc-business", slug: "business", name: { bn: "ব্যবসায় সংগঠন ও ব্যবস্থাপনা", en: "Business Organisation and Management" }, groups: ["business"], classes: [11, 12], cover: "/covers/hsc-business.webp", mcqMarks: 25, tone: "rose", icon: "briefcase" }),
  S({ id: "hsc-finance", slug: "finance", name: { bn: "ফিন্যান্স, ব্যাংকিং ও বীমা", en: "Finance, Banking and Insurance" }, groups: ["business"], classes: [11, 12], cover: "/covers/hsc-finance.webp", mcqMarks: 25, tone: "brand", icon: "landmark" }),
  S({ id: "hsc-economics", slug: "economics", name: { bn: "অর্থনীতি", en: "Economics" }, groups: ["humanities"], classes: [11, 12], cover: "/covers/hsc-economics.webp", mcqMarks: 25, tone: "marigold", icon: "trending-up" }),
  S({ id: "hsc-civics", slug: "civics", name: { bn: "পৌরনীতি ও সুশাসন", en: "Civics and Good Governance" }, groups: ["humanities"], classes: [11, 12], cover: "/covers/hsc-civics.webp", mcqMarks: 25, tone: "rose", icon: "scale" }),
  S({ id: "hsc-geography", slug: "geography", name: { bn: "ভূগোল", en: "Geography" }, groups: ["humanities"], classes: [11, 12], cover: "/covers/hsc-geography.webp", mcqMarks: 25, tone: "lagoon", icon: "map" }),
];

export const subjectById = new Map(SUBJECTS.map((s) => [s.id, s]));

export function subjectsForStudent(classLevel: ClassLevel, group: "science" | "business" | "humanities" | "general"): Subject[] {
  return SUBJECTS.filter(
    (s) => s.classes.includes(classLevel) && (s.groups === "all" || group === "general" || s.groups.includes(group)),
  );
}

export function subjectBySlug(classLevel: ClassLevel, slug: string): Subject | undefined {
  return SUBJECTS.find((s) => s.classes.includes(classLevel) && s.slug === slug);
}
