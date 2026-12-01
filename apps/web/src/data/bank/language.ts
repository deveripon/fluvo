import type { Difficulty, QuestionTag } from "@plusmcq/contracts";
import { shared } from "./build";
import { b } from "./author";

/**
 * Bangla and English. Both read the same in the Bangla and English versions, so each item is
 * written once and published to both.
 */

type Four = [string, string, string, string];
const s = (id: string, topic: string, answer: 0 | 1 | 2 | 3, difficulty: Difficulty, tag: QuestionTag, stem: string, options: Four, explanation: string, trap?: string) =>
  b(id, topic, answer, difficulty, tag, [stem, options, explanation], undefined, trap ? { trap: [trap] } : {});

/* ---------------- English ---------------- */

const english = [
  // Class 5
  s("c5e-01", "c5-english-ch1-t1", 2, "easy", "memory", "Which word is a noun?", ["run", "happy", "book", "quickly"], "A noun names a person, place or thing. ‘Book’ is a thing."),
  s("c5e-02", "c5-english-ch1-t2", 1, "easy", "memory", "Which word is an adjective?", ["sing", "sweet", "slowly", "she"], "An adjective describes a noun: a sweet mango."),
  s("c5e-03", "c5-english-ch2-t1", 1, "easy", "conceptual", "I saw ___ elephant at the zoo.", ["a", "an", "the", "no article"], "‘Elephant’ begins with a vowel sound, so it takes ‘an’."),
  s("c5e-04", "c5-english-ch3-t1", 1, "easy", "memory", "We go to school ___ Sunday.", ["in", "on", "at", "of"], "Use ‘on’ with days: on Sunday, on 16 December."),
  s("c5e-05", "c5-english-ch4-t1", 1, "easy", "memory", "The plural of ‘box’ is—", ["boxs", "boxes", "boxies", "box"], "Words ending in -x add -es: box → boxes."),
  s("c5e-06", "c5-english-ch4-t1", 0, "easy", "memory", "The feminine of ‘king’ is—", ["queen", "princess", "lady", "madam"], "King → queen; prince → princess."),
  s("c5e-07", "c5-english-ch5-t1", 1, "easy", "conceptual", "They ___ football every day.", ["plays", "play", "is playing", "has play"], "‘Every day’ calls for the present simple; with ‘they’ the verb has no -s."),
  s("c5e-08", "c5-english-ch6-t1", 1, "easy", "memory", "The opposite of ‘hot’ is—", ["warm", "cold", "big", "new"], "Hot ↔ cold."),
  // Class 6
  s("c6e-01", "c6-english-ch1-t1", 0, "easy", "memory", "Which word is a pronoun?", ["they", "tree", "jump", "green"], "A pronoun stands in place of a noun: they, he, she, it."),
  s("c6e-02", "c6-english-ch1-t2", 1, "easy", "memory", "The comparative form of ‘good’ is—", ["gooder", "better", "best", "more good"], "Good → better → best. It is irregular."),
  s("c6e-03", "c6-english-ch2-t1", 1, "medium", "tricky", "He is ___ honest man.", ["a", "an", "the", "no article"], "The ‘h’ in ‘honest’ is silent, so the word starts with a vowel sound and takes ‘an’.", "Go by the sound, not the first letter."),
  s("c6e-04", "c6-english-ch3-t1", 2, "easy", "memory", "We will meet ___ 5 o'clock.", ["in", "on", "at", "by"], "Use ‘at’ with a clock time."),
  s("c6e-05", "c6-english-ch4-t1", 1, "easy", "memory", "The plural of ‘mouse’ is—", ["mouses", "mice", "mices", "mouse"], "Mouse → mice, like foot → feet."),
  s("c6e-06", "c6-english-ch4-t1", 0, "easy", "memory", "The feminine of ‘lion’ is—", ["lioness", "lionet", "she-lion", "lionie"], "Lion → lioness; tiger → tigress."),
  s("c6e-07", "c6-english-ch5-t1", 2, "easy", "conceptual", "He ___ football yesterday.", ["play", "plays", "played", "playing"], "‘Yesterday’ points to the past, so use the past simple."),
  s("c6e-08", "c6-english-ch6-t1", 1, "easy", "memory", "The antonym of ‘ancient’ is—", ["old", "modern", "early", "past"], "Ancient means very old; its opposite is modern."),
  // Class 7
  s("c7e-01", "c7-english-ch1-t1", 0, "easy", "memory", "Which is a collective noun?", ["team", "player", "goal", "quick"], "A collective noun names a group: a team of players."),
  s("c7e-02", "c7-english-ch1-t2", 2, "easy", "conceptual", "This is the ___ building in the city.", ["tall", "taller", "tallest", "more tall"], "Comparing one with all the others takes the superlative: the tallest."),
  s("c7e-03", "c7-english-ch2-t1", 0, "medium", "tricky", "She is ___ university student.", ["a", "an", "the", "no article"], "‘University’ starts with a ‘you’ sound, a consonant sound, so it takes ‘a’.", "A vowel letter does not always mean a vowel sound."),
  s("c7e-04", "c7-english-ch3-t1", 2, "easy", "memory", "I was born ___ 2012.", ["on", "at", "in", "since"], "Use ‘in’ with years and months."),
  s("c7e-05", "c7-english-ch5-t1", 1, "easy", "conceptual", "Look! The baby ___.", ["sleeps", "is sleeping", "slept", "has slept"], "‘Look!’ shows the action is happening now, so use the present continuous."),
  s("c7e-06", "c7-english-ch6-t1", 1, "medium", "memory", "The synonym of ‘abundant’ is—", ["scarce", "plentiful", "rare", "small"], "Abundant means more than enough: plentiful."),
  // Class 8
  s("c8e-01", "c8-english-ch1-t1", 2, "medium", "tricky", "Choose the correct pronoun: ___ and I went to the market.", ["Me", "Him", "She", "Her"], "The pronoun is part of the subject, so it takes the subject form: she."),
  s("c8e-02", "c8-english-ch1-t2", 2, "easy", "conceptual", "In ‘She sings beautifully’, the word ‘beautifully’ is a(n)—", ["noun", "adjective", "adverb", "verb"], "It tells how she sings, so it modifies a verb: an adverb."),
  s("c8e-03", "c8-english-ch2-t1", 2, "easy", "memory", "___ sun rises in the east.", ["A", "An", "The", "No article"], "Use ‘the’ with things there is only one of: the sun, the moon."),
  s("c8e-04", "c8-english-ch4-t1", 1, "medium", "memory", "The plural of ‘datum’ is—", ["datums", "data", "datas", "datae"], "Datum → data, from Latin."),
  s("c8e-05", "c8-english-ch5-t1", 1, "medium", "conceptual", "If it rains, we ___ at home.", ["stay", "will stay", "stayed", "would stay"], "A real condition about the future: if + present, will + verb."),
  s("c8e-06", "c8-english-ch5-t1", 1, "easy", "conceptual", "I ___ my homework already.", ["finish", "have finished", "am finishing", "finishes"], "‘Already’ with a finished action that matters now takes the present perfect."),
  s("c8e-07", "c8-english-ch6-t1", 1, "medium", "memory", "The antonym of ‘generous’ is—", ["kind", "mean", "rich", "brave"], "Generous means ready to give; its opposite is mean."),
  s("c8e-08", "c8-english-ch7-t1", 0, "medium", "conceptual", "The passive form of ‘Rahim writes a letter’ is—", ["A letter is written by Rahim.", "A letter was written by Rahim.", "A letter is being written by Rahim.", "A letter has written by Rahim."], "Present simple active → am/is/are + past participle: is written."),
  s("c8e-09", "c8-english-ch7-t1", 1, "medium", "conceptual", "He said, “I am ill.” → He said that ___.", ["he is ill", "he was ill", "I was ill", "I am ill"], "Reported speech after a past reporting verb: I → he, am → was."),
  // Class 9–10, English first paper
  s("c9e1-01", "c910-english-1-ch1-t1", 2, "easy", "conceptual", "Read: “Pohela Boishakh is the first day of the Bangla calendar. People wear new clothes, visit fairs and eat panta-ilish.” What do people eat on this day?", ["Pitha only", "Biryani", "Panta-ilish", "Nothing special"], "The passage says people eat panta-ilish."),
  s("c9e1-02", "c910-english-1-ch1-t1", 0, "medium", "conceptual", "Read: “Mangroves protect the coast. Their roots hold the soil and slow down storm surges.” How do mangroves protect the coast?", ["Their roots hold soil and slow surges", "They make the sea calm forever", "They stop all rain", "They raise the land"], "The passage names two ways: roots hold the soil and slow storm surges."),
  s("c9e1-03", "c910-english-1-ch2-t1", 0, "medium", "conceptual", "“The crops withered in the scorching heat.” Here ‘scorching’ means—", ["very hot", "very cold", "wet", "gentle"], "Scorching heat is heat hot enough to burn; it made the crops wither."),
  s("c9e1-04", "c910-english-1-ch2-t1", 3, "medium", "conceptual", "“Rana was reluctant to speak in front of the class.” ‘Reluctant’ means—", ["eager", "proud", "able", "unwilling"], "Reluctant means unwilling or hesitant."),
  // Class 9–10, English second paper
  s("c9e2-01", "c910-english-2-ch1-t1", 2, "medium", "memory", "___ Meghna is a big river.", ["A", "An", "The", "No article"], "Names of rivers take ‘the’: the Padma, the Meghna."),
  s("c9e2-02", "c910-english-2-ch1-t1", 1, "medium", "tricky", "He is ___ MP.", ["a", "an", "the", "no article"], "‘MP’ is read ‘em-pee’, starting with a vowel sound, so it takes ‘an’.", "Abbreviations follow the sound of the first letter's name."),
  s("c9e2-03", "c910-english-2-ch2-t1", 1, "easy", "tricky", "I have been waiting ___ two hours.", ["since", "for", "from", "at"], "‘For’ with a length of time; ‘since’ with a starting point."),
  s("c9e2-04", "c910-english-2-ch2-t1", 2, "easy", "memory", "The shop is closed ___ Friday.", ["in", "at", "on", "by"], "Use ‘on’ with days."),
  s("c9e2-05", "c910-english-2-ch3-t1", 1, "medium", "conceptual", "Each of the boys ___ a prize.", ["get", "gets", "getting", "have got"], "‘Each’ is singular, so the verb is singular: gets."),
  s("c9e2-06", "c910-english-2-ch3-t1", 2, "hard", "tricky", "Neither he nor I ___ guilty.", ["is", "are", "am", "be"], "With neither … nor, the verb agrees with the nearer subject, ‘I’: am.", "Look at the subject next to the verb, not the first one."),
  s("c9e2-07", "c910-english-2-ch3-t2", 1, "medium", "conceptual", "She ___ for the bus since morning.", ["waits", "has been waiting", "is waiting", "waited"], "An action that began in the past and is still going on, with ‘since’, takes the present perfect continuous."),
  s("c9e2-08", "c910-english-2-ch4-t1", 0, "medium", "conceptual", "Open the door. (Passive)", ["Let the door be opened.", "The door is opened.", "The door be opened.", "Let the door opened."], "Imperative → Let + object + be + past participle."),
  s("c9e2-09", "c910-english-2-ch5-t1", 0, "easy", "memory", "The synonym of ‘vast’ is—", ["huge", "narrow", "tiny", "weak"], "Vast means very large: huge."),
  // Class 11–12
  s("hen-01", "hsc-english-ch1-t1", 0, "easy", "memory", "Which is an abstract noun?", ["honesty", "table", "teacher", "river"], "An abstract noun names a quality or idea you cannot touch: honesty."),
  s("hen-02", "hsc-english-ch1-t2", 1, "easy", "conceptual", "He runs ___ than his brother.", ["fast", "faster", "fastest", "more fastly"], "‘Than’ signals a comparison of two: faster."),
  s("hen-03", "hsc-english-ch2-t1", 0, "medium", "tricky", "He is ___ European.", ["a", "an", "the", "no article"], "‘European’ starts with a ‘you’ sound, so it takes ‘a’.", "Eu- sounds like ‘you’."),
  s("hen-04", "hsc-english-ch3-t1", 1, "medium", "memory", "He is good ___ mathematics.", ["in", "at", "on", "for"], "Good at, bad at, clever at."),
  s("hen-05", "hsc-english-ch3-t1", 0, "easy", "memory", "She is fond ___ music.", ["of", "with", "for", "in"], "Fond of, proud of, afraid of."),
  s("hen-06", "hsc-english-ch4-t1", 1, "medium", "memory", "The plural of ‘phenomenon’ is—", ["phenomenons", "phenomena", "phenomenas", "phenomenon"], "Phenomenon → phenomena, from Greek, like criterion → criteria."),
  s("hen-07", "hsc-english-ch5-t1", 1, "hard", "tricky", "It is high time we ___ the work.", ["start", "started", "will start", "have started"], "‘It is high time’ is followed by the past simple, even though it means now.", "The past form here does not mean the past."),
  s("hen-08", "hsc-english-ch5-t1", 2, "medium", "tricky", "I wish I ___ a bird.", ["am", "was", "were", "be"], "An unreal wish takes ‘were’ for every person."),
  s("hen-09", "hsc-english-ch6-t1", 0, "medium", "memory", "The synonym of ‘eminent’ is—", ["famous", "ordinary", "rich", "angry"], "Eminent means well known and respected."),
  s("hen-10", "hsc-english-ch6-t1", 1, "medium", "memory", "The antonym of ‘scarcity’ is—", ["shortage", "abundance", "lack", "need"], "Scarcity is a shortage; its opposite is abundance."),
  s("hen-11", "hsc-english-ch7-t1", 0, "hard", "conceptual", "Who wrote this letter? (Passive)", ["By whom was this letter written?", "Who was this letter written?", "By whom this letter was written?", "Whom was this letter written by him?"], "‘Who’ becomes ‘By whom’, followed by the passive question order: was + subject + past participle."),
  s("hen-12", "hsc-english-ch7-t1", 0, "medium", "conceptual", "He said to me, “Do you know him?” (Indirect)", ["He asked me if I knew him.", "He said to me that I knew him.", "He asked me if I know him.", "He asked me did I know him."], "A yes/no question becomes ‘asked + if’, in statement order, with the tense moved back."),
];

/* ---------------- Bangla ---------------- */

// Facts used across classes, re-tagged into each class's chapter list.
const lit = (cls: string, n: string) => {
  const t = (ch: number, tp = 1) => `${cls}-ch${ch}-t${tp}`;
  const id = (k: string) => `${n}-${k}`;
  return {
    sun: s(id("01"), t(3, 1), 0, "easy", "memory", "‘সূর্য’ শব্দের সমার্থক শব্দ কোনটি?", ["রবি", "শশী", "সুধাকর", "নিশাকর"], "রবি, ভানু, তপন, দিবাকর সূর্যের সমার্থক। শশী, সুধাকর ও নিশাকর চাঁদের সমার্থক।", "চাঁদ ও সূর্যের সমার্থক শব্দ গুলিয়ে ফেলা খুব সাধারণ ভুল।"),
    water: s(id("02"), t(3, 1), 1, "easy", "memory", "‘জল’ শব্দের সমার্থক শব্দ কোনটি?", ["অনল", "বারি", "অনিল", "অম্বর"], "বারি, সলিল, নীর, পানি জলের সমার্থক। অনল মানে আগুন, অনিল বাতাস, অম্বর আকাশ।"),
    rise: s(id("03"), t(3, 2), 0, "easy", "memory", "‘উন্নতি’ শব্দের বিপরীত শব্দ কোনটি?", ["অবনতি", "প্রগতি", "উত্থান", "বৃদ্ধি"], "উন্নতি ↔ অবনতি।"),
    give: s(id("04"), t(3, 2), 2, "easy", "memory", "‘আদান’ শব্দের বিপরীত শব্দ কোনটি?", ["গ্রহণ", "আগমন", "প্রদান", "দান"], "আদান মানে গ্রহণ করা; এর বিপরীত প্রদান।"),
    nazrul: s(id("05"), t(4), 1, "easy", "memory", "বাংলাদেশের জাতীয় কবি কে?", ["রবীন্দ্রনাথ ঠাকুর", "কাজী নজরুল ইসলাম", "জসীমউদ্‌দীন", "জীবনানন্দ দাশ"], "কাজী নজরুল ইসলাম বাংলাদেশের জাতীয় কবি; তাঁকে ‘বিদ্রোহী কবি’ও বলা হয়।"),
    anthem: s(id("06"), t(4), 0, "easy", "memory", "বাংলাদেশের জাতীয় সংগীত ‘আমার সোনার বাংলা’ কার লেখা?", ["রবীন্দ্রনাথ ঠাকুর", "কাজী নজরুল ইসলাম", "দ্বিজেন্দ্রলাল রায়", "জসীমউদ্‌দীন"], "জাতীয় সংগীতটি রবীন্দ্রনাথ ঠাকুরের লেখা। রণসংগীত ‘চল্ চল্ চল্’ নজরুলের।"),
    palli: s(id("07"), t(4), 2, "easy", "memory", "কাকে ‘পল্লিকবি’ বলা হয়?", ["সুকান্ত ভট্টাচার্য", "শামসুর রাহমান", "জসীমউদ্‌দীন", "সুফিয়া কামাল"], "গ্রামবাংলার জীবন নিয়ে লেখার জন্য জসীমউদ্‌দীনকে পল্লিকবি বলা হয়। ‘নকশী কাঁথার মাঠ’ তাঁর বিখ্যাত কাব্য।"),
    idiom1: s(id("08"), t(5), 0, "medium", "memory", "‘অকালকুষ্মাণ্ড’ বাগধারার অর্থ কী?", ["অপদার্থ", "অসময়ের ফল", "অল্প বয়সী", "খুব ধনী"], "অকালকুষ্মাণ্ড মানে অপদার্থ বা অকেজো ব্যক্তি।"),
    idiom2: s(id("09"), t(5), 3, "medium", "memory", "‘অরণ্যে রোদন’ বাগধারার অর্থ কী?", ["বনে ঘুরে বেড়ানো", "খুব দুঃখ পাওয়া", "গোপনে কাঁদা", "নিষ্ফল আবেদন"], "যেখানে শোনার কেউ নেই সেখানে কাঁদা, অর্থাৎ নিষ্ফল আবেদন।"),
    spell1: s(id("10"), t(6), 0, "medium", "tricky", "কোন বানানটি শুদ্ধ?", ["মুহূর্ত", "মূহুর্ত", "মুহুর্ত", "মূহূর্ত"], "শুদ্ধ বানান ‘মুহূর্ত’: ম-এ হ্রস্ব উ-কার, হ-এ দীর্ঘ ঊ-কার।"),
    spell2: s(id("11"), t(6), 2, "medium", "tricky", "কোন বানানটি শুদ্ধ?", ["পরিক্ষা", "পরীখ্যা", "পরীক্ষা", "পরিখ্যা"], "শুদ্ধ বানান ‘পরীক্ষা’ (পরি + ঈক্ষা)।"),
  };
};

const pick = <T extends Record<string, unknown>>(o: T, keys: (keyof T)[]) => keys.map((k) => o[k]);

const c6lit = lit("c6-bangla", "c6bn");
const c7lit = lit("c7-bangla", "c7bn");
const c8lit = lit("c8-bangla", "c8bn");
const c9lit = lit("c910-bangla-1", "c9bn");
const hlit = lit("hsc-bangla", "hbn");

const bangla = [
  // Class 5
  s("c5bn-01", "c5-bangla-ch1-t1", 0, "easy", "memory", "‘ক্ষ’ যুক্তবর্ণটি কোন কোন বর্ণ মিলে গঠিত?", ["ক + ষ", "ক + খ", "খ + ষ", "ক + স"], "ক্ষ = ক + ষ, যেমন ‘পক্ষী’, ‘শিক্ষা’।"),
  s("c5bn-02", "c5-bangla-ch1-t1", 2, "medium", "tricky", "‘জ্ঞ’ যুক্তবর্ণটি কোন কোন বর্ণ মিলে গঠিত?", ["গ + ঞ", "জ + ন", "জ + ঞ", "জ + ঙ"], "জ্ঞ = জ + ঞ, যেমন ‘জ্ঞান’। উচ্চারণ ‘গ্যঁ’-এর মতো হলেও গঠনে গ নেই।", "উচ্চারণ শুনে গ মনে হয়, কিন্তু লেখায় জ + ঞ।"),
  s("c5bn-03", "c5-bangla-ch2-t1", 1, "easy", "memory", "‘পাখি’ শব্দের সমার্থক শব্দ কোনটি?", ["তরু", "বিহঙ্গ", "বারি", "অনল"], "বিহঙ্গ, পক্ষী, খেচর পাখির সমার্থক। তরু মানে গাছ।"),
  s("c5bn-04", "c5-bangla-ch2-t2", 0, "easy", "memory", "‘দিন’ শব্দের বিপরীত শব্দ কোনটি?", ["রাত", "সকাল", "দুপুর", "বিকাল"], "দিন ↔ রাত।"),
  s("c5bn-05", "c5-bangla-ch3-t1", 2, "easy", "memory", "প্রশ্ন করা হলে বাক্যের শেষে কোন চিহ্ন বসে?", ["দাঁড়ি (।)", "কমা (,)", "প্রশ্নবোধক চিহ্ন (?)", "বিস্ময়সূচক চিহ্ন (!)"], "প্রশ্নসূচক বাক্যের শেষে প্রশ্নবোধক চিহ্ন বসে: তুমি কোথায় যাচ্ছ?"),
  s("c5bn-06", "c5-bangla-ch4-t1", 0, "medium", "tricky", "কোন বানানটি শুদ্ধ?", ["শ্রেণি", "শ্রেনী", "স্রেণি", "শ্রেনি"], "প্রমিত বানান ‘শ্রেণি’: ণ-এ হ্রস্ব ই-কার।"),
  s("c5bn-07", "c5-bangla-ch5-t1", 0, "easy", "memory", "‘আমাদের ছোট নদী চলে বাঁকে বাঁকে’ কবিতাটি কার লেখা?", ["রবীন্দ্রনাথ ঠাকুর", "কাজী নজরুল ইসলাম", "সুকুমার রায়", "জসীমউদ্‌দীন"], "কবিতাটি রবীন্দ্রনাথ ঠাকুরের লেখা।"),
  s("c5bn-08", "c5-bangla-ch5-t1", 2, "easy", "memory", "‘বাবুরাম সাপুড়ে’ ছড়াটি কার লেখা?", ["যোগীন্দ্রনাথ সরকার", "রবীন্দ্রনাথ ঠাকুর", "সুকুমার রায়", "সুফিয়া কামাল"], "মজার ছড়া ‘বাবুরাম সাপুড়ে’ সুকুমার রায়ের লেখা।"),
  // Class 6
  ...pick(c6lit, ["sun", "rise", "nazrul", "anthem", "spell2"]),
  s("c6bn-p1", "c6-bangla-ch2-t1", 1, "easy", "memory", "‘থাকব না কো বদ্ধ ঘরে, দেখব এবার জগৎটাকে’ — চরণটি কোন কবির?", ["রবীন্দ্রনাথ ঠাকুর", "কাজী নজরুল ইসলাম", "সুকান্ত ভট্টাচার্য", "জীবনানন্দ দাশ"], "চরণটি কাজী নজরুল ইসলামের ‘সংকল্প’ কবিতার।"),
  s("c6bn-p2", "c6-bangla-ch2-t1", 0, "medium", "memory", "‘কাজলা দিদি’ কবিতার কবি কে?", ["যতীন্দ্রমোহন বাগচী", "সত্যেন্দ্রনাথ দত্ত", "সুকুমার রায়", "কামিনী রায়"], "‘কাজলা দিদি’ যতীন্দ্রমোহন বাগচীর লেখা।"),
  // Class 7
  ...pick(c7lit, ["water", "give", "palli", "idiom1", "spell1"]),
  s("c7bn-p1", "c7-bangla-ch2-t1", 2, "medium", "memory", "‘জগৎ জুড়িয়া এক জাতি আছে, সে জাতির নাম মানুষ জাতি’ — কোন কবির লেখা?", ["কাজী নজরুল ইসলাম", "রবীন্দ্রনাথ ঠাকুর", "সত্যেন্দ্রনাথ দত্ত", "কুসুমকুমারী দাশ"], "চরণটি সত্যেন্দ্রনাথ দত্তের ‘মানুষ জাতি’ কবিতার।"),
  s("c7bn-p2", "c7-bangla-ch1-t1", 0, "medium", "memory", "‘সুলতানার স্বপ্ন’ কার লেখা?", ["বেগম রোকেয়া", "সুফিয়া কামাল", "জাহানারা ইমাম", "শামসুন নাহার মাহমুদ"], "‘সুলতানার স্বপ্ন’ (Sultana's Dream) বেগম রোকেয়া সাখাওয়াত হোসেনের লেখা।"),
  // Class 8
  ...pick(c8lit, ["sun", "give", "nazrul", "idiom2", "spell1"]),
  s("c8bn-p1", "c8-bangla-ch2-t1", 3, "medium", "memory", "‘আমার পরিচয়’ কবিতাটি কার লেখা?", ["শামসুর রাহমান", "আল মাহমুদ", "নির্মলেন্দু গুণ", "সৈয়দ শামসুল হক"], "‘আমি জন্মেছি বাংলায়’ — ‘আমার পরিচয়’ কবিতাটি সৈয়দ শামসুল হকের লেখা।"),
  s("c8bn-p2", "c8-bangla-ch1-t1", 1, "medium", "memory", "‘একাত্তরের দিনগুলি’ গ্রন্থের লেখক কে?", ["সেলিনা হোসেন", "জাহানারা ইমাম", "হুমায়ূন আহমেদ", "সুফিয়া কামাল"], "মুক্তিযুদ্ধের দিনলিপি ‘একাত্তরের দিনগুলি’ জাহানারা ইমামের লেখা।"),
  // Class 9–10, Bangla first paper
  ...pick(c9lit, ["water", "rise", "palli", "idiom1", "idiom2", "spell2"]),
  s("c9bn-p1", "c910-bangla-1-ch1-t1", 0, "medium", "memory", "‘বই পড়া’ প্রবন্ধের লেখক কে?", ["প্রমথ চৌধুরী", "মোতাহের হোসেন চৌধুরী", "রবীন্দ্রনাথ ঠাকুর", "কাজী মোতাহার হোসেন"], "‘বই পড়া’ প্রবন্ধটি প্রমথ চৌধুরীর লেখা।"),
  s("c9bn-p2", "c910-bangla-1-ch1-t1", 2, "medium", "conceptual", "‘সুভা’ গল্পে সুভার প্রধান বৈশিষ্ট্য কোনটি?", ["সে খুব মুখরা", "সে লেখাপড়ায় সেরা", "সে কথা বলতে পারত না", "সে শহরে থাকত"], "রবীন্দ্রনাথের ‘সুভা’ গল্পের সুভা কথা বলতে পারত না; চোখের ভাষা ও প্রকৃতির সঙ্গে তার বন্ধুত্বই গল্পের কেন্দ্র।"),
  s("c9bn-p3", "c910-bangla-1-ch2-t1", 1, "medium", "memory", "‘কপোতাক্ষ নদ’ কবিতাটি কোন ধরনের কবিতা?", ["গীতিকবিতা", "সনেট", "ছড়া", "মহাকাব্য"], "মাইকেল মধুসূদন দত্তের ‘কপোতাক্ষ নদ’ চৌদ্দ চরণের সনেট বা চতুর্দশপদী কবিতা।"),
  s("c9bn-p4", "c910-bangla-1-ch4-t1", 0, "medium", "memory", "বাংলা সাহিত্যে অমিত্রাক্ষর ছন্দের প্রবর্তক কে?", ["মাইকেল মধুসূদন দত্ত", "রবীন্দ্রনাথ ঠাকুর", "ঈশ্বরচন্দ্র বিদ্যাসাগর", "বঙ্কিমচন্দ্র চট্টোপাধ্যায়"], "মাইকেল মধুসূদন দত্ত অমিত্রাক্ষর ছন্দ ও বাংলা সনেটের প্রবর্তক।"),
  // Class 11–12, Bangla first paper
  ...pick(hlit, ["sun", "give", "idiom2", "spell1"]),
  s("hbn-p1", "hsc-bangla-ch1-t1", 0, "medium", "memory", "‘অপরিচিতা’ গল্পের লেখক কে?", ["রবীন্দ্রনাথ ঠাকুর", "শরৎচন্দ্র চট্টোপাধ্যায়", "মানিক বন্দ্যোপাধ্যায়", "সৈয়দ ওয়ালীউল্লাহ"], "‘অপরিচিতা’ রবীন্দ্রনাথ ঠাকুরের গল্প; অনুপম ও কল্যাণী এর প্রধান চরিত্র।"),
  s("hbn-p2", "hsc-bangla-ch1-t1", 2, "medium", "memory", "‘বায়ান্নর দিনগুলো’ রচনাটি কোন গ্রন্থ থেকে নেওয়া?", ["কারাগারের রোজনামচা", "আমার দেখা নয়াচীন", "অসমাপ্ত আত্মজীবনী", "একাত্তরের দিনগুলি"], "‘বায়ান্নর দিনগুলো’ বঙ্গবন্ধু শেখ মুজিবুর রহমানের ‘অসমাপ্ত আত্মজীবনী’ থেকে নেওয়া।"),
  s("hbn-p3", "hsc-bangla-ch2-t1", 3, "medium", "memory", "‘আঠারো বছর বয়স’ কবিতার কবি কে?", ["কাজী নজরুল ইসলাম", "শামসুর রাহমান", "জীবনানন্দ দাশ", "সুকান্ত ভট্টাচার্য"], "‘আঠারো বছর বয়স কী দুঃসহ’ — কবিতাটি সুকান্ত ভট্টাচার্যের।"),
  s("hbn-p4", "hsc-bangla-ch2-t1", 1, "medium", "memory", "‘তাহারেই পড়ে মনে’ কবিতার কবি কে?", ["কামিনী রায়", "সুফিয়া কামাল", "বেগম রোকেয়া", "জসীমউদ্‌দীন"], "‘তাহারেই পড়ে মনে’ কবি সুফিয়া কামালের লেখা।"),
  s("hbn-p5", "hsc-bangla-ch4-t1", 2, "medium", "memory", "‘লালসালু’ উপন্যাসের লেখক কে?", ["শওকত ওসমান", "আবু ইসহাক", "সৈয়দ ওয়ালীউল্লাহ", "হুমায়ূন আহমেদ"], "‘লালসালু’ সৈয়দ ওয়ালীউল্লাহর উপন্যাস; মজিদ এর প্রধান চরিত্র।"),
];

/* ---------------- Bangla second paper (grammar) ---------------- */

const grammar = [
  // Class 8
  s("c8g-01", "c8-bangla-2-ch1-t1", 2, "easy", "memory", "বাংলা বর্ণমালায় ব্যঞ্জনবর্ণ কয়টি?", ["১১টি", "৩৫টি", "৩৯টি", "৫০টি"], "বাংলা বর্ণমালায় স্বরবর্ণ ১১টি ও ব্যঞ্জনবর্ণ ৩৯টি, মোট ৫০টি।", "৫০ হলো মোট বর্ণ, শুধু ব্যঞ্জনবর্ণ নয়।"),
  s("c8g-02", "c8-bangla-2-ch2-t1", 0, "easy", "memory", "‘হিমালয়’ শব্দের সন্ধি বিচ্ছেদ কোনটি?", ["হিম + আলয়", "হিমা + আলয়", "হিম + লয়", "হি + মালয়"], "অ + আ = আ: হিম + আলয় = হিমালয়।"),
  s("c8g-03", "c8-bangla-2-ch3-t1", 1, "easy", "conceptual", "‘সুন্দর’ শব্দটি কোন পদ?", ["বিশেষ্য", "বিশেষণ", "সর্বনাম", "ক্রিয়া"], "‘সুন্দর’ কোনো কিছুর গুণ বোঝায়, তাই এটি বিশেষণ: সুন্দর ফুল।"),
  s("c8g-04", "c8-bangla-2-ch4-t1", 3, "easy", "conceptual", "‘মা-বাবা’ কোন সমাস?", ["কর্মধারয়", "দ্বিগু", "বহুব্রীহি", "দ্বন্দ্ব"], "মা ও বাবা — দুটি পদের অর্থই প্রধান, তাই দ্বন্দ্ব সমাস।"),
  s("c8g-05", "c8-bangla-2-ch5-t1", 1, "medium", "conceptual", "‘ছাদ থেকে পড়ে গেল’ — ‘ছাদ থেকে’ কোন কারক?", ["করণ কারক", "অপাদান কারক", "অধিকরণ কারক", "কর্ম কারক"], "যা থেকে কিছু বিচ্যুত বা পতিত হয় তা অপাদান কারক।"),
  s("c8g-06", "c8-bangla-2-ch6-t1", 0, "easy", "memory", "গঠন অনুসারে বাক্য কত প্রকার?", ["তিন প্রকার", "দুই প্রকার", "পাঁচ প্রকার", "চার প্রকার"], "গঠন অনুসারে বাক্য তিন প্রকার: সরল, জটিল ও যৌগিক।"),
  s("c8g-07", "c8-bangla-2-ch7-t1", 2, "medium", "memory", "‘কূপমণ্ডূক’ বাগধারার অর্থ কী?", ["ব্যাঙের ছানা", "গভীর জ্ঞানী", "সীমিত জ্ঞানের মানুষ", "কুয়ার পানি"], "কুয়ার ব্যাঙ বাইরের জগৎ চেনে না; তাই কূপমণ্ডূক মানে সীমিত জ্ঞানের বা ঘরকুনো মানুষ।"),
  s("c8g-08", "c8-bangla-2-ch8-t1", 1, "medium", "tricky", "কোন বানানটি শুদ্ধ?", ["উজ্জল", "উজ্জ্বল", "উজ্বল", "উজ্জ্বোল"], "শুদ্ধ বানান ‘উজ্জ্বল’ (জ্জ্ব)।"),
  // Class 9–10
  s("c9g-01", "c910-bangla-2-ch1-t1", 1, "medium", "memory", "বাংলা ভাষায় মৌলিক স্বরধ্বনি কয়টি?", ["৫টি", "৭টি", "১১টি", "৯টি"], "মৌলিক স্বরধ্বনি ৭টি: অ, আ, ই, উ, এ, ও, অ্যা। ঐ ও ঔ যৌগিক স্বর।"),
  s("c9g-02", "c910-bangla-2-ch1-t1", 2, "medium", "conceptual", "কোনটি অল্পপ্রাণ ধ্বনি?", ["খ", "ঘ", "ক", "থ"], "উচ্চারণে বাতাস কম বের হয় এমন ধ্বনি অল্পপ্রাণ: ক। খ, ঘ ও থ মহাপ্রাণ।"),
  s("c9g-03", "c910-bangla-2-ch2-t1", 1, "medium", "tricky", "‘গায়ক’ শব্দের সন্ধি বিচ্ছেদ কোনটি?", ["গা + য়ক", "গৈ + অক", "গায় + অক", "গা + অক"], "ঐ + অ = আয়: গৈ + অক = গায়ক।"),
  s("c9g-04", "c910-bangla-2-ch2-t1", 0, "medium", "memory", "‘নমস্কার’ শব্দের সন্ধি বিচ্ছেদ কোনটি?", ["নমঃ + কার", "নম + স্কার", "নমস্ + কার", "নমো + কার"], "বিসর্গ সন্ধি: নমঃ + কার = নমস্কার।"),
  s("c9g-05", "c910-bangla-2-ch3-t1", 2, "medium", "tricky", "‘সিংহাসন’ কোন সমাস?", ["উপমান কর্মধারয়", "রূপক কর্মধারয়", "মধ্যপদলোপী কর্মধারয়", "দ্বিগু"], "সিংহ চিহ্নিত আসন — মাঝের ‘চিহ্নিত’ পদ লোপ পেয়েছে, তাই মধ্যপদলোপী কর্মধারয়।"),
  s("c9g-06", "c910-bangla-2-ch3-t1", 3, "medium", "conceptual", "‘ত্রিভুজ’ কোন সমাস?", ["দ্বন্দ্ব", "বহুব্রীহি", "কর্মধারয়", "দ্বিগু"], "তিন ভুজের সমাহার — সংখ্যাবাচক শব্দ আগে থাকায় দ্বিগু সমাস।"),
  s("c9g-07", "c910-bangla-2-ch4-t1", 0, "easy", "conceptual", "‘ঘরে বসে আছি’ — ‘ঘরে’ কোন কারক?", ["অধিকরণ কারক", "অপাদান কারক", "কর্ম কারক", "করণ কারক"], "ক্রিয়ার স্থান বা কাল বোঝালে অধিকরণ কারক।"),
  s("c9g-08", "c910-bangla-2-ch5-t1", 1, "medium", "memory", "‘পাঠক’ শব্দের প্রকৃতি-প্রত্যয় কোনটি?", ["√পাঠ + ক", "√পঠ্ + অক", "√পড় + অক", "√পঠ + ক"], "পঠ্ ধাতুর সঙ্গে অক প্রত্যয়: √পঠ্ + অক = পাঠক।"),
];

export const LANGUAGE_QUESTIONS = shared([...english, ...(bangla as ReturnType<typeof s>[]), ...grammar]);
