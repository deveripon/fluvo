import type { Chapter, Topic } from "@plusmcq/contracts";

/** Chapter lists follow NCTB textbook order. Topic lists are the content team's breakdown of each chapter. */
type ChapterSeed = [bn: string, en: string, topics: [string, string][]];

function build(subjectId: string, seeds: ChapterSeed[]): { chapters: Chapter[]; topics: Topic[] } {
  const chapters: Chapter[] = [];
  const topics: Topic[] = [];
  seeds.forEach(([bn, en, ts], i) => {
    const chapterId = `${subjectId}-ch${i + 1}`;
    chapters.push({ id: chapterId, subjectId, number: i + 1, name: { bn, en } });
    ts.forEach(([tbn, ten], j) => topics.push({ id: `${chapterId}-t${j + 1}`, chapterId, name: { bn: tbn, en: ten }, conceptCardId: `cc-${chapterId}-t${j + 1}` }));
  });
  return { chapters, topics };
}

const physics = build("c910-physics", [
  ["ভৌত রাশি ও পরিমাপ", "Physical quantities and measurement", [["মৌলিক ও লব্ধ রাশি", "Fundamental and derived quantities"], ["পরিমাপের একক", "Units of measurement"], ["স্লাইড ক্যালিপার্স ও স্ক্রু গজ", "Slide callipers and screw gauge"]]],
  ["গতি", "Motion", [["স্থিতি ও গতি", "Rest and motion"], ["দ্রুতি ও বেগ", "Speed and velocity"], ["ত্বরণ", "Acceleration"], ["গতির সমীকরণ", "Equations of motion"], ["পড়ন্ত বস্তু", "Falling bodies"]]],
  ["বল", "Force", [["নিউটনের গতির সূত্র", "Newton's laws of motion"], ["ভরবেগ", "Momentum"], ["ঘর্ষণ", "Friction"]]],
  ["কাজ, ক্ষমতা ও শক্তি", "Work, power and energy", [["কাজ", "Work"], ["গতিশক্তি ও বিভব শক্তি", "Kinetic and potential energy"], ["ক্ষমতা ও কর্মদক্ষতা", "Power and efficiency"]]],
  ["পদার্থের অবস্থা ও চাপ", "States of matter and pressure", [["ঘনত্ব", "Density"], ["চাপ", "Pressure"], ["প্লবতা ও আর্কিমিডিসের নীতি", "Buoyancy and Archimedes' principle"]]],
  ["বস্তুর উপর তাপের প্রভাব", "Effect of heat on matter", [["তাপমাত্রা ও তাপমাত্রিক স্কেল", "Temperature and scales"], ["তাপীয় প্রসারণ", "Thermal expansion"], ["আপেক্ষিক তাপ", "Specific heat"]]],
  ["তরঙ্গ ও শব্দ", "Waves and sound", [["তরঙ্গের বৈশিষ্ট্য", "Properties of waves"], ["শব্দের বেগ", "Speed of sound"], ["শ্রাব্যতার সীমা", "Range of hearing"]]],
  ["আলোর প্রতিফলন", "Reflection of light", [["প্রতিফলনের সূত্র", "Laws of reflection"], ["সমতল দর্পণ", "Plane mirrors"], ["গোলীয় দর্পণ", "Spherical mirrors"]]],
  ["আলোর প্রতিসরণ", "Refraction of light", [["প্রতিসরণের সূত্র", "Laws of refraction"], ["পূর্ণ অভ্যন্তরীণ প্রতিফলন", "Total internal reflection"], ["লেন্স", "Lenses"]]],
  ["স্থির বিদ্যুৎ", "Static electricity", [["আধান", "Charge"], ["তড়িৎ আবেশ", "Electrostatic induction"]]],
  ["চল বিদ্যুৎ", "Current electricity", [["ওহমের সূত্র", "Ohm's law"], ["রোধের সন্নিবেশ", "Combination of resistors"], ["বিদ্যুৎ শক্তি ও ব্যয়", "Electrical energy and cost"]]],
  ["বিদ্যুতের চৌম্বক ক্রিয়া", "Magnetic effect of current", [["তড়িৎচুম্বক", "Electromagnets"], ["ট্রান্সফরমার", "Transformers"]]],
  ["আধুনিক পদার্থবিজ্ঞান ও ইলেকট্রনিক্স", "Modern physics and electronics", [["তেজস্ক্রিয়তা", "Radioactivity"], ["ইলেকট্রনিক্স", "Electronics"]]],
  ["জীবন বাঁচাতে পদার্থবিজ্ঞান", "Physics to save lives", [["চিকিৎসায় পদার্থবিজ্ঞান", "Physics in medicine"]]],
]);

const chemistry = build("c910-chemistry", [
  ["রসায়নের ধারণা", "Concepts of chemistry", [["রসায়নের পরিধি", "Scope of chemistry"], ["গবেষণাগারের নিরাপত্তা", "Laboratory safety"]]],
  ["পদার্থের অবস্থা", "States of matter", [["কণার গতিতত্ত্ব", "Kinetic particle theory"], ["ব্যাপন ও নিঃসরণ", "Diffusion and effusion"]]],
  ["পদার্থের গঠন", "Structure of matter", [["পরমাণুর গঠন", "Atomic structure"], ["ইলেকট্রন বিন্যাস", "Electron configuration"], ["আইসোটোপ", "Isotopes"]]],
  ["পর্যায় সারণি", "Periodic table", [["গ্রুপ ও পর্যায়", "Groups and periods"], ["নিষ্ক্রিয় গ্যাস", "Noble gases"]]],
  ["রাসায়নিক বন্ধন", "Chemical bonding", [["আয়নিক বন্ধন", "Ionic bonds"], ["সমযোজী বন্ধন", "Covalent bonds"]]],
  ["মোলের ধারণা ও রাসায়নিক গণনা", "Mole concept and stoichiometry", [["মোল ও অ্যাভোগেড্রো সংখ্যা", "Mole and Avogadro's number"], ["মোলার ভর", "Molar mass"]]],
  ["রাসায়নিক বিক্রিয়া", "Chemical reactions", [["জারণ-বিজারণ", "Redox reactions"], ["বিক্রিয়ার হার", "Rate of reaction"]]],
  ["রসায়ন ও শক্তি", "Chemistry and energy", [["তাপ উৎপাদী ও তাপহারী বিক্রিয়া", "Exothermic and endothermic reactions"]]],
  ["এসিড-ক্ষারক সমতা", "Acid–base balance", [["pH স্কেল", "The pH scale"], ["প্রশমন", "Neutralisation"]]],
  ["খনিজ সম্পদ: ধাতু-অধাতু", "Mineral resources: metals and non-metals", [["ধাতু নিষ্কাশন", "Extraction of metals"], ["মরিচা", "Rusting"]]],
  ["খনিজ সম্পদ: জীবাশ্ম", "Mineral resources: fossils", [["হাইড্রোকার্বন", "Hydrocarbons"]]],
  ["আমাদের জীবনে রসায়ন", "Chemistry in our lives", [["খাদ্য ও রসায়ন", "Food and chemistry"]]],
]);

const biology = build("c910-biology", [
  ["জীবন পাঠ", "Lessons on life", [["জীবের শ্রেণিবিন্যাস", "Classification of living things"]]],
  ["জীবকোষ ও টিস্যু", "Cells and tissues", [["কোষের অঙ্গাণু", "Cell organelles"], ["টিস্যু", "Tissues"]]],
  ["কোষ বিভাজন", "Cell division", [["মাইটোসিস", "Mitosis"], ["মিয়োসিস", "Meiosis"]]],
  ["জীবনীশক্তি", "Bioenergetics", [["সালোকসংশ্লেষণ", "Photosynthesis"], ["শ্বসন", "Respiration"]]],
  ["খাদ্য, পুষ্টি এবং পরিপাক", "Food, nutrition and digestion", [["ভিটামিন", "Vitamins"], ["পরিপাক তন্ত্র", "Digestive system"]]],
  ["জীবে পরিবহন", "Transport in organisms", [["রক্ত", "Blood"], ["হৃৎপিণ্ড", "The heart"]]],
  ["গ্যাসীয় বিনিময়", "Gas exchange", [["শ্বসনতন্ত্র", "Respiratory system"]]],
  ["রেচন প্রক্রিয়া", "Excretion", [["বৃক্ক", "Kidneys"]]],
  ["দৃঢ়তা প্রদান ও চলন", "Support and movement", [["কঙ্কালতন্ত্র", "Skeletal system"]]],
  ["সমন্বয়", "Coordination", [["স্নায়ুতন্ত্র", "Nervous system"], ["হরমোন", "Hormones"]]],
  ["জীবের প্রজনন", "Reproduction", [["উদ্ভিদের প্রজনন", "Reproduction in plants"]]],
  ["জীবের বংশগতি ও বিবর্তন", "Heredity and evolution", [["ক্রোমোসোম ও DNA", "Chromosomes and DNA"]]],
  ["জীবের পরিবেশ", "Environment", [["খাদ্যশৃঙ্খল", "Food chains"]]],
  ["জীবপ্রযুক্তি", "Biotechnology", [["জিন প্রকৌশল", "Genetic engineering"]]],
]);

const math = build("c910-math", [
  ["বাস্তব সংখ্যা", "Real numbers", [["মূলদ ও অমূলদ সংখ্যা", "Rational and irrational numbers"]]],
  ["সেট ও ফাংশন", "Sets and functions", [["সেট", "Sets"], ["শক্তি সেট", "Power sets"]]],
  ["বীজগাণিতিক রাশি", "Algebraic expressions", [["বীজগাণিতিক সূত্র", "Algebraic identities"], ["উৎপাদকে বিশ্লেষণ", "Factorisation"]]],
  ["সূচক ও লগারিদম", "Indices and logarithms", [["সূচকের নিয়ম", "Laws of indices"], ["লগারিদম", "Logarithms"]]],
  ["এক চলকবিশিষ্ট সমীকরণ", "Equations in one variable", [["সরল সমীকরণ", "Linear equations"]]],
  ["রেখা, কোণ ও ত্রিভুজ", "Lines, angles and triangles", [["ত্রিভুজের কোণ", "Angles of a triangle"]]],
  ["ব্যবহারিক জ্যামিতি", "Practical geometry", [["ত্রিভুজ অঙ্কন", "Constructing triangles"]]],
  ["বৃত্ত", "Circles", [["বৃত্তের পরিধি ও ক্ষেত্রফল", "Circumference and area"]]],
  ["ত্রিকোণমিতিক অনুপাত", "Trigonometric ratios", [["ত্রিকোণমিতিক অভেদ", "Trigonometric identities"]]],
  ["দূরত্ব ও উচ্চতা", "Heights and distances", [["উন্নতি ও অবনতি কোণ", "Angles of elevation and depression"]]],
  ["বীজগাণিতিক অনুপাত ও সমানুপাত", "Ratio and proportion", [["সমানুপাত", "Proportion"]]],
  ["দুই চলকবিশিষ্ট সরল সহসমীকরণ", "Simultaneous linear equations", [["সমাধানের পদ্ধতি", "Methods of solution"]]],
  ["সসীম ধারা", "Finite series", [["সমান্তর ধারা", "Arithmetic series"]]],
  ["অনুপাত, সদৃশতা ও প্রতিসমতা", "Ratio, similarity and symmetry", [["সদৃশ ত্রিভুজ", "Similar triangles"]]],
  ["ক্ষেত্রফল সম্পর্কিত উপপাদ্য ও সম্পাদ্য", "Theorems on area", [["পিথাগোরাসের উপপাদ্য", "Pythagoras' theorem"]]],
  ["পরিমিতি", "Mensuration", [["আয়তন", "Volume"]]],
  ["পরিসংখ্যান", "Statistics", [["গড়, মধ্যক ও প্রচুরক", "Mean, median and mode"]]],
]);

const higherMath = build("c910-higher-math", [
  ["সেট ও ফাংশন", "Sets and functions", [["ফাংশনের ডোমেন ও রেঞ্জ", "Domain and range"]]],
  ["বীজগাণিতিক রাশি", "Algebraic expressions", [["ভাগশেষ উপপাদ্য", "Remainder theorem"]]],
  ["জ্যামিতি", "Geometry", [["অ্যাপোলোনিয়াসের উপপাদ্য", "Apollonius' theorem"]]],
  ["জ্যামিতিক অঙ্কন", "Geometric construction", [["বৃত্ত অঙ্কন", "Constructing circles"]]],
  ["সমীকরণ", "Equations", [["দ্বিঘাত সমীকরণ", "Quadratic equations"]]],
  ["অসমতা", "Inequalities", [["এক চলকের অসমতা", "Inequalities in one variable"]]],
  ["অসীম ধারা", "Infinite series", [["গুণোত্তর ধারা", "Geometric series"]]],
  ["ত্রিকোণমিতি", "Trigonometry", [["রেডিয়ান পরিমাপ", "Radian measure"]]],
  ["সূচকীয় ও লগারিদমীয় ফাংশন", "Exponential and log functions", [["লগারিদমীয় ফাংশন", "Logarithmic functions"]]],
  ["দ্বিপদী বিস্তৃতি", "Binomial expansion", [["দ্বিপদী উপপাদ্য", "Binomial theorem"]]],
  ["স্থানাঙ্ক জ্যামিতি", "Coordinate geometry", [["দূরত্ব সূত্র", "Distance formula"]]],
  ["সমতলীয় ভেক্টর", "Vectors in a plane", [["ভেক্টরের মান", "Magnitude of a vector"]]],
  ["ঘন জ্যামিতি", "Solid geometry", [["ঘনবস্তুর আয়তন", "Volumes of solids"]]],
  ["সম্ভাবনা", "Probability", [["সম্ভাবনার মৌলিক ধারণা", "Basic probability"]]],
]);

const ict = build("c910-ict", [
  ["তথ্য ও যোগাযোগ প্রযুক্তি এবং আমাদের বাংলাদেশ", "ICT and our Bangladesh", [["ডিজিটাল সেবা", "Digital services"]]],
  ["কম্পিউটার ও কম্পিউটার ব্যবহারকারীর নিরাপত্তা", "Computer and user safety", [["হার্ডওয়্যার", "Hardware"], ["কম্পিউটার ভাইরাস", "Computer viruses"]]],
  ["আমার লেখালেখি ও হিসাব", "My writing and accounts", [["ওয়ার্ড প্রসেসর", "Word processors"], ["স্প্রেডশিট", "Spreadsheets"]]],
  ["মাল্টিমিডিয়া ও গ্রাফিক্স", "Multimedia and graphics", [["ছবি সম্পাদনা", "Image editing"]]],
  ["ডেটাবেজের ব্যবহার", "Using databases", [["ডেটাবেজের ধারণা", "Database concepts"]]],
]);

const bangla2 = build("c910-bangla-2", [
  ["ধ্বনি ও বর্ণ", "Sounds and letters", [["স্বরবর্ণ ও ব্যঞ্জনবর্ণ", "Vowels and consonants"]]],
  ["সন্ধি", "Sandhi", [["স্বরসন্ধি", "Vowel sandhi"]]],
  ["সমাস", "Compounds (samas)", [["কর্মধারয় সমাস", "Karmadharaya"]]],
  ["কারক ও বিভক্তি", "Case and inflection", [["কারকের প্রকারভেদ", "Kinds of case"]]],
  ["প্রকৃতি ও প্রত্যয়", "Roots and suffixes", [["কৃৎ প্রত্যয়", "Krit suffixes"]]],
]);

const english2 = build("c910-english-2", [
  ["Articles", "Articles", [["Use of articles", "Use of articles"]]],
  ["Prepositions", "Prepositions", [["Prepositions of time", "Prepositions of time"]]],
  ["Right form of verbs", "Right form of verbs", [["Subject–verb agreement", "Subject–verb agreement"], ["Present perfect continuous", "Present perfect continuous"]]],
  ["Voice", "Voice", [["Active and passive", "Active and passive"]]],
  ["Vocabulary", "Vocabulary", [["Synonyms", "Synonyms"]]],
]);

const bgs = build("c910-bgs", [
  ["বাংলাদেশের মুক্তিযুদ্ধ ও স্বাধীনতা", "Liberation war and independence", [["স্বাধীনতা ঘোষণা", "Declaration of independence"]]],
  ["বাংলাদেশের প্রাকৃতিক পরিবেশ", "Natural environment of Bangladesh", [["বনভূমি", "Forests"]]],
  ["আন্তর্জাতিক সংস্থা", "International organisations", [["জাতিসংঘ", "The United Nations"]]],
  ["বাংলাদেশের অর্থনীতি", "Economy of Bangladesh", [["অর্থনীতির খাত", "Sectors of the economy"]]],
  ["বাংলাদেশের সংবিধান ও রাষ্ট্রব্যবস্থা", "Constitution and state", [["রাষ্ট্রের মূলনীতি", "Fundamental principles"]]],
  ["বাংলাদেশের জনসংখ্যা", "Population of Bangladesh", [["জনসংখ্যা সমস্যা", "Population challenges"]]],
]);

/* ---------- Bangla and English: skill units used for MCQ practice across the textbook ---------- */
const BN_LIT: ChapterSeed[] = [
  ["গদ্য", "Prose", [["গদ্যের বিষয়বস্তু", "Content of the prose lessons"]]],
  ["কবিতা", "Poetry", [["কবিতার বিষয়বস্তু", "Content of the poems"]]],
  ["শব্দার্থ", "Word meanings", [["সমার্থক শব্দ", "Synonyms"], ["বিপরীত শব্দ", "Antonyms"]]],
  ["লেখক ও কবি পরিচিতি", "Writers and poets", [["লেখক পরিচিতি", "About the writers"]]],
  ["বাগধারা", "Idioms", [["বাগধারার অর্থ", "Meanings of idioms"]]],
  ["বানান ও যতিচিহ্ন", "Spelling and punctuation", [["শুদ্ধ বানান", "Correct spelling"]]],
];
const EN_UNITS = (extra: ChapterSeed[] = []): ChapterSeed[] => [
  ["Parts of speech", "Parts of speech", [["Nouns and pronouns", "Nouns and pronouns"], ["Adjectives and adverbs", "Adjectives and adverbs"]]],
  ["Articles", "Articles", [["Use of articles", "Use of articles"]]],
  ["Prepositions", "Prepositions", [["Prepositions of place and time", "Prepositions of place and time"]]],
  ["Number and gender", "Number and gender", [["Plural forms", "Plural forms"]]],
  ["Tense", "Tense", [["Present and past tense", "Present and past tense"]]],
  ["Vocabulary", "Vocabulary", [["Synonyms and antonyms", "Synonyms and antonyms"]]],
  ...extra,
];

/* ---------- Class 8 ---------- */
const c8bangla = build("c8-bangla", BN_LIT);
const c8bangla2 = build("c8-bangla-2", [
  ["ধ্বনি ও বর্ণ", "Sounds and letters", [["স্বরধ্বনি ও ব্যঞ্জনধ্বনি", "Vowels and consonants"]]],
  ["সন্ধি", "Sandhi", [["সন্ধি বিচ্ছেদ", "Splitting sandhi"]]],
  ["শব্দ ও পদ", "Words and parts of speech", [["পদের প্রকারভেদ", "Kinds of parts of speech"]]],
  ["সমাস", "Compounds (samas)", [["সমাসের প্রকারভেদ", "Kinds of samas"]]],
  ["কারক ও বিভক্তি", "Case and inflection", [["কারকের প্রকারভেদ", "Kinds of case"]]],
  ["বাক্য", "Sentences", [["বাক্যের প্রকারভেদ", "Kinds of sentences"]]],
  ["বাগধারা", "Idioms", [["বাগধারার অর্থ", "Meanings of idioms"]]],
  ["বানান ও যতিচিহ্ন", "Spelling and punctuation", [["শুদ্ধ বানান", "Correct spelling"]]],
]);
const c8english = build("c8-english", EN_UNITS([["Voice and narration", "Voice and narration", [["Active and passive", "Active and passive"]]]]));
const c8math = build("c8-math", [
  ["প্যাটার্ন", "Patterns", [["সংখ্যার প্যাটার্ন", "Number patterns"]]],
  ["মুনাফা", "Profit and interest", [["সরল মুনাফা", "Simple interest"]]],
  ["পরিমাপ", "Measurement", [["আয়তক্ষেত্রের ক্ষেত্রফল", "Area of a rectangle"]]],
  ["বীজগাণিতিক সূত্রাবলি ও প্রয়োগ", "Algebraic formulae and uses", [["বর্গের সূত্র", "Square identities"]]],
  ["বীজগাণিতিক ভগ্নাংশ", "Algebraic fractions", [["ভগ্নাংশের লঘিষ্ঠকরণ", "Simplifying fractions"]]],
  ["সরল সহসমীকরণ", "Simultaneous equations", [["সমাধান", "Solving"]]],
  ["সেট", "Sets", [["সেটের ধারণা", "Idea of a set"]]],
  ["চতুর্ভুজ", "Quadrilaterals", [["চতুর্ভুজের কোণ", "Angles of a quadrilateral"]]],
  ["পিথাগোরাসের উপপাদ্য", "Pythagoras' theorem", [["সমকোণী ত্রিভুজ", "Right triangles"]]],
  ["বৃত্ত", "Circles", [["বৃত্তের অংশ", "Parts of a circle"]]],
  ["তথ্য ও উপাত্ত", "Information and data", [["গড়", "Mean"]]],
]);
const c8science = build("c8-science", [
  ["প্রাণীর শ্রেণিবিন্যাস", "Classification of animals", [["মেরুদণ্ডী প্রাণী", "Vertebrates"]]],
  ["জীবের বৃদ্ধি ও বংশগতি", "Growth and heredity", [["কোষ বিভাজন", "Cell division"]]],
  ["ব্যাপন, অভিস্রবণ ও প্রস্বেদন", "Diffusion, osmosis and transpiration", [["অভিস্রবণ", "Osmosis"]]],
  ["উদ্ভিদের খাদ্য তৈরি", "How plants make food", [["সালোকসংশ্লেষণ", "Photosynthesis"]]],
  ["মানবদেহের রক্ত সংবহন", "Blood circulation", [["রক্ত", "Blood"]]],
  ["পরমাণুর গঠন", "Atomic structure", [["ইলেকট্রন, প্রোটন ও নিউট্রন", "Electrons, protons and neutrons"]]],
  ["পৃথিবী ও মহাকর্ষ", "Earth and gravitation", [["অভিকর্ষ", "Gravity"]]],
  ["রাসায়নিক বিক্রিয়া", "Chemical reactions", [["বিক্রিয়ার প্রকারভেদ", "Kinds of reactions"]]],
  ["শব্দ", "Sound", [["শব্দের উৎপত্তি", "How sound is made"]]],
  ["অম্ল, ক্ষারক ও লবণ", "Acids, bases and salts", [["নির্দেশক", "Indicators"]]],
  ["আলো", "Light", [["আলোর প্রতিফলন", "Reflection of light"]]],
  ["খাদ্য ও পুষ্টি", "Food and nutrition", [["খাদ্য উপাদান", "Nutrients"]]],
  ["পরিবেশ ও বাস্তুতন্ত্র", "Environment and ecosystems", [["খাদ্যশৃঙ্খল", "Food chains"]]],
]);
const c8bgs = build("c8-bgs", [
  ["বাংলাদেশের স্বাধীনতা যুদ্ধ", "Liberation war of Bangladesh", [["১৯৭১ সালের ঘটনা", "Events of 1971"]]],
  ["বাংলাদেশের সংস্কৃতি", "Culture of Bangladesh", [["উৎসব", "Festivals"]]],
  ["বাংলাদেশের অর্থনীতি", "Economy of Bangladesh", [["কৃষি ও শিল্প", "Agriculture and industry"]]],
  ["জলবায়ু ও দুর্যোগ", "Climate and disasters", [["প্রাকৃতিক দুর্যোগ", "Natural disasters"]]],
  ["জনসংখ্যা", "Population", [["জনসংখ্যার ধারণা", "Population basics"]]],
  ["বাংলাদেশের রাষ্ট্রব্যবস্থা", "State and government", [["সংবিধান", "The constitution"]]],
  ["আন্তর্জাতিক সম্পর্ক", "International relations", [["আন্তর্জাতিক সংস্থা", "International organisations"]]],
]);
const ICT_LOW: ChapterSeed[] = [
  ["তথ্য ও যোগাযোগ প্রযুক্তি পরিচিতি", "Introduction to ICT", [["ICT-এর ব্যবহার", "Uses of ICT"]]],
  ["কম্পিউটারের যন্ত্রপাতি", "Computer hardware", [["ইনপুট ও আউটপুট যন্ত্র", "Input and output devices"]]],
  ["সফটওয়্যার", "Software", [["অপারেটিং সিস্টেম", "Operating systems"]]],
  ["ইন্টারনেট ও ই-মেইল", "Internet and e-mail", [["ইন্টারনেটের ব্যবহার", "Using the internet"]]],
  ["নিরাপদ ও নৈতিক ব্যবহার", "Safe and ethical use", [["সাইবার নিরাপত্তা", "Cyber safety"]]],
];
const c8ict = build("c8-ict", ICT_LOW);

/* ---------- Class 7 ---------- */
const c7bangla = build("c7-bangla", BN_LIT);
const c7english = build("c7-english", EN_UNITS());
const c7math = build("c7-math", [
  ["মূলদ ও অমূলদ সংখ্যা", "Rational and irrational numbers", [["বর্গমূল", "Square roots"]]],
  ["সমানুপাত ও লাভ-ক্ষতি", "Proportion, profit and loss", [["লাভ-ক্ষতি", "Profit and loss"]]],
  ["পরিমাপ", "Measurement", [["দৈর্ঘ্য ও ওজনের একক", "Units of length and weight"]]],
  ["বীজগাণিতিক রাশির গুণ ও ভাগ", "Multiplying and dividing expressions", [["সূচকের নিয়ম", "Laws of indices"]]],
  ["বীজগাণিতিক সূত্রাবলি ও প্রয়োগ", "Algebraic formulae", [["বর্গের সূত্র", "Square identities"]]],
  ["বীজগাণিতিক ভগ্নাংশ", "Algebraic fractions", [["ভগ্নাংশের লঘিষ্ঠকরণ", "Simplifying fractions"]]],
  ["সরল সমীকরণ", "Simple equations", [["সমীকরণের সমাধান", "Solving equations"]]],
  ["সমান্তরাল সরলরেখা", "Parallel lines", [["একান্তর কোণ", "Alternate angles"]]],
  ["ত্রিভুজ", "Triangles", [["ত্রিভুজের কোণের সমষ্টি", "Angle sum of a triangle"]]],
  ["সর্বসমতা ও সদৃশতা", "Congruence and similarity", [["সর্বসম ত্রিভুজ", "Congruent triangles"]]],
  ["তথ্য ও উপাত্ত", "Information and data", [["গড়", "Mean"]]],
]);
const c7science = build("c7-science", [
  ["জীবের শ্রেণিবিভাগ", "Classification of living things", [["অণুজীব", "Microorganisms"]]],
  ["কোষ ও টিস্যু", "Cells and tissues", [["কোষের গঠন", "Structure of a cell"]]],
  ["উদ্ভিদের পুষ্টি", "Plant nutrition", [["খনিজ লবণ", "Mineral salts"]]],
  ["মানবদেহ", "The human body", [["পরিপাক", "Digestion"]]],
  ["পদার্থের গঠন", "Structure of matter", [["মৌল ও যৌগ", "Elements and compounds"]]],
  ["তাপ ও তাপমাত্রা", "Heat and temperature", [["তাপমাত্রা পরিমাপ", "Measuring temperature"]]],
  ["আলো", "Light", [["আলোর সরলরৈখিক গতি", "Light travels in straight lines"]]],
  ["বিদ্যুৎ ও চুম্বক", "Electricity and magnetism", [["চুম্বকের ধর্ম", "Properties of magnets"]]],
  ["পরিবেশ ও বাস্তুতন্ত্র", "Environment and ecosystems", [["বাস্তুতন্ত্রের উপাদান", "Parts of an ecosystem"]]],
  ["পৃথিবী ও মহাকাশ", "Earth and space", [["সৌরজগৎ", "The solar system"]]],
]);
const c7bgs = build("c7-bgs", [
  ["বাংলাদেশের স্বাধীনতা সংগ্রাম", "Bangladesh's struggle for independence", [["ভাষা আন্দোলন", "The language movement"]]],
  ["বাংলাদেশের সংস্কৃতি", "Culture of Bangladesh", [["লোকসংস্কৃতি", "Folk culture"]]],
  ["বাংলাদেশের ভৌগোলিক পরিবেশ", "Geography of Bangladesh", [["নদ-নদী", "Rivers"]]],
  ["জনসংখ্যা", "Population", [["জনসংখ্যা বৃদ্ধি", "Population growth"]]],
  ["প্রাকৃতিক দুর্যোগ", "Natural disasters", [["দুর্যোগ মোকাবিলা", "Coping with disasters"]]],
  ["নাগরিকতা", "Citizenship", [["নাগরিকের অধিকার", "Rights of citizens"]]],
  ["আন্তর্জাতিক সংস্থা", "International organisations", [["সার্ক", "SAARC"]]],
]);
const c7ict = build("c7-ict", ICT_LOW);

/* ---------- Class 6 ---------- */
const c6bangla = build("c6-bangla", BN_LIT);
const c6english = build("c6-english", EN_UNITS());
const c6math = build("c6-math", [
  ["প্রাকৃতিক সংখ্যা ও ভগ্নাংশ", "Natural numbers and fractions", [["গ.সা.গু ও ল.সা.গু", "HCF and LCM"], ["ভগ্নাংশ", "Fractions"]]],
  ["অনুপাত ও শতকরা", "Ratio and percentage", [["শতকরা", "Percentage"]]],
  ["পূর্ণসংখ্যা", "Integers", [["ঋণাত্মক সংখ্যা", "Negative numbers"]]],
  ["বীজগাণিতিক রাশি", "Algebraic expressions", [["রাশির মান", "Value of an expression"]]],
  ["সরল সমীকরণ", "Simple equations", [["সমীকরণের সমাধান", "Solving equations"]]],
  ["জ্যামিতির মৌলিক ধারণা", "Basic ideas of geometry", [["কোণ", "Angles"]]],
  ["ব্যবহারিক জ্যামিতি", "Practical geometry", [["অঙ্কন", "Constructions"]]],
  ["তথ্য ও উপাত্ত", "Information and data", [["গড়", "Mean"]]],
]);
const c6science = build("c6-science", [
  ["জীবজগৎ", "The living world", [["উদ্ভিদ ও প্রাণী", "Plants and animals"]]],
  ["পদার্থ ও এর বৈশিষ্ট্য", "Matter and its properties", [["পদার্থের অবস্থা", "States of matter"]]],
  ["কোষ", "Cells", [["কোষের অংশ", "Parts of a cell"]]],
  ["উদ্ভিদের বৃদ্ধি ও বংশবৃদ্ধি", "Plant growth and reproduction", [["ফুল ও ফল", "Flowers and fruit"]]],
  ["মিশ্রণ", "Mixtures", [["মিশ্রণ পৃথকীকরণ", "Separating mixtures"]]],
  ["শক্তি", "Energy", [["শক্তির রূপ", "Forms of energy"]]],
  ["আলো ও শব্দ", "Light and sound", [["ছায়া", "Shadows"]]],
  ["খাদ্য ও পুষ্টি", "Food and nutrition", [["সুষম খাদ্য", "A balanced diet"]]],
  ["পরিবেশ", "Environment", [["পরিবেশ দূষণ", "Pollution"]]],
]);
const c6bgs = build("c6-bgs", [
  ["আমাদের মুক্তিযুদ্ধ", "Our liberation war", [["মুক্তিযুদ্ধের পটভূমি", "Background of the war"]]],
  ["বাংলাদেশের ইতিহাস ও ঐতিহ্য", "History and heritage", [["প্রাচীন নিদর্শন", "Ancient sites"]]],
  ["বাংলাদেশের ভৌগোলিক পরিবেশ", "Geography of Bangladesh", [["অবস্থান ও সীমানা", "Location and borders"]]],
  ["জনসংখ্যা", "Population", [["জনসংখ্যার ধারণা", "Population basics"]]],
  ["নাগরিক অধিকার ও কর্তব্য", "Rights and duties", [["শিশু অধিকার", "Children's rights"]]],
  ["আন্তর্জাতিক সহযোগিতা", "International cooperation", [["জাতিসংঘ", "The United Nations"]]],
]);
const c6ict = build("c6-ict", ICT_LOW);

/* ---------- Class 5 ---------- */
const c5bangla = build("c5-bangla", [
  ["বর্ণ ও শব্দ", "Letters and words", [["যুক্তবর্ণ", "Conjunct letters"]]],
  ["শব্দার্থ", "Word meanings", [["সমার্থক শব্দ", "Synonyms"], ["বিপরীত শব্দ", "Antonyms"]]],
  ["বাক্য ও যতিচিহ্ন", "Sentences and punctuation", [["যতিচিহ্ন", "Punctuation"]]],
  ["বানান", "Spelling", [["শুদ্ধ বানান", "Correct spelling"]]],
  ["কবি ও লেখক", "Poets and writers", [["কবি পরিচিতি", "About the poets"]]],
]);
const c5english = build("c5-english", EN_UNITS());
const c5math = build("c5-math", [
  ["গুণ", "Multiplication", [["বড় সংখ্যার গুণ", "Multiplying large numbers"]]],
  ["ভাগ", "Division", [["ভাগ", "Division"]]],
  ["চার প্রক্রিয়ার সরল অঙ্ক", "Simplification", [["বন্ধনী", "Brackets"]]],
  ["গুণিতক ও গুণনীয়ক", "Multiples and factors", [["ল.সা.গু ও গ.সা.গু", "LCM and HCF"]]],
  ["ভগ্নাংশ", "Fractions", [["সাধারণ ভগ্নাংশ", "Common fractions"]]],
  ["দশমিক ভগ্নাংশ", "Decimal fractions", [["দশমিকের যোগ-বিয়োগ", "Adding decimals"]]],
  ["শতকরা", "Percentage", [["শতকরা হিসাব", "Working with percentages"]]],
  ["পরিমাপ", "Measurement", [["দৈর্ঘ্য ও ওজন", "Length and weight"]]],
  ["সময়", "Time", [["সময়ের হিসাব", "Working with time"]]],
  ["উপাত্ত", "Data", [["গড়", "Average"]]],
  ["জ্যামিতি", "Geometry", [["ত্রিভুজ ও চতুর্ভুজ", "Triangles and quadrilaterals"]]],
]);
const c5science = build("c5-science", [
  ["আমাদের পরিবেশ", "Our environment", [["জীব ও জড়", "Living and non-living"]]],
  ["জীবের বৈশিষ্ট্য", "Living things", [["উদ্ভিদের অংশ", "Parts of a plant"]]],
  ["পানি", "Water", [["পানির উৎস ও ব্যবহার", "Sources and uses of water"]]],
  ["বায়ু", "Air", [["বায়ুর উপাদান", "Parts of air"]]],
  ["পদার্থ ও শক্তি", "Matter and energy", [["তাপ", "Heat"]]],
  ["খাদ্য ও পুষ্টি", "Food and nutrition", [["খাদ্যের উপাদান", "Food groups"]]],
  ["সুস্থ জীবন", "Healthy living", [["রোগ প্রতিরোধ", "Preventing disease"]]],
  ["আবহাওয়া ও জলবায়ু", "Weather and climate", [["ঋতু", "Seasons"]]],
  ["মহাবিশ্ব", "The universe", [["সৌরজগৎ", "The solar system"]]],
]);
const c5bgs = build("c5-bgs", [
  ["আমাদের মুক্তিযুদ্ধ", "Our liberation war", [["স্বাধীনতা দিবস", "Independence Day"]]],
  ["বাংলাদেশের ভৌগোলিক পরিচয়", "Geography of Bangladesh", [["বিভাগ ও জেলা", "Divisions and districts"]]],
  ["আমাদের সংস্কৃতি", "Our culture", [["জাতীয় প্রতীক", "National symbols"]]],
  ["নাগরিক অধিকার ও কর্তব্য", "Rights and duties", [["নাগরিকের কর্তব্য", "Duties of citizens"]]],
  ["এশিয়ার দেশসমূহ", "Countries of Asia", [["প্রতিবেশী দেশ", "Neighbouring countries"]]],
]);

/* ---------- Class 9–10 subjects beyond science ---------- */
const bangla1 = build("c910-bangla-1", BN_LIT);
const english1 = build("c910-english-1", [
  ["Reading for understanding", "Reading for understanding", [["Seen passages", "Seen passages"]]],
  ["Vocabulary in context", "Vocabulary in context", [["Word meanings", "Word meanings"]]],
]);
const science = build("c910-science", [
  ["উন্নততর জীবনধারা", "A better way of life", [["খাদ্য ও পুষ্টি", "Food and nutrition"]]],
  ["জীবনের জন্য পানি", "Water for life", [["পানির গুণাগুণ", "Properties of water"]]],
  ["হৃদযন্ত্রের যত কথা", "All about the heart", [["রক্তচাপ", "Blood pressure"]]],
  ["নবজীবনের সূচনা", "The beginning of new life", [["বংশগতি", "Heredity"]]],
  ["দেখতে হলে আলো চাই", "We need light to see", [["চোখ ও দৃষ্টি", "The eye and vision"]]],
  ["পলিমার", "Polymers", [["প্রাকৃতিক ও কৃত্রিম পলিমার", "Natural and synthetic polymers"]]],
  ["অম্ল, ক্ষারক ও লবণের ব্যবহার", "Uses of acids, bases and salts", [["pH", "pH"]]],
  ["আমাদের সম্পদ", "Our resources", [["প্রাকৃতিক গ্যাস", "Natural gas"]]],
  ["দুর্যোগের সাথে বসবাস", "Living with disasters", [["জলবায়ু পরিবর্তন", "Climate change"]]],
  ["এসো বলকে জানি", "Getting to know force", [["বল ও গতি", "Force and motion"]]],
  ["জীবপ্রযুক্তি", "Biotechnology", [["টিস্যু কালচার", "Tissue culture"]]],
  ["সবাই কাছাকাছি", "Everyone close together", [["তথ্যপ্রযুক্তি", "Information technology"]]],
  ["জীবন বাঁচাতে বিজ্ঞান", "Science to save lives", [["রোগ নির্ণয়", "Diagnosis"]]],
]);
const islam = build("c910-islam", [
  ["আকাইদ ও নৈতিক জীবন", "Beliefs and moral life", [["ইমান", "Faith"]]],
  ["শরিয়তের উৎস", "Sources of Shariah", [["কুরআন ও হাদিস", "Quran and Hadith"]]],
  ["ইবাদত", "Worship", [["সালাত ও সাওম", "Salat and sawm"]]],
  ["আখলাক", "Character", [["সত্যবাদিতা", "Truthfulness"]]],
  ["আদর্শ জীবনচরিত", "Exemplary lives", [["মহানবি (স.)", "The Prophet (pbuh)"]]],
]);
const accounting = build("c910-accounting", [
  ["হিসাববিজ্ঞান পরিচিতি", "Introduction to accounting", [["হিসাববিজ্ঞানের উদ্দেশ্য", "Purpose of accounting"]]],
  ["লেনদেন", "Transactions", [["লেনদেনের বৈশিষ্ট্য", "Features of a transaction"]]],
  ["দুতরফা দাখিলা পদ্ধতি", "Double-entry system", [["ডেবিট ও ক্রেডিট", "Debit and credit"]]],
  ["হিসাব সমীকরণ", "Accounting equation", [["সম্পদ = দায় + মালিকানা স্বত্ব", "Assets = liabilities + equity"]]],
  ["জাবেদা", "Journal", [["জাবেদা দাখিলা", "Journal entries"]]],
  ["খতিয়ান", "Ledger", [["খতিয়ানের ছক", "Ledger format"]]],
  ["নগদান বই", "Cash book", [["নগদান বইয়ের প্রকারভেদ", "Kinds of cash book"]]],
  ["রেওয়ামিল", "Trial balance", [["রেওয়ামিলের উদ্দেশ্য", "Purpose of a trial balance"]]],
]);
const business = build("c910-business", [
  ["ব্যবসায় পরিচিতি", "Introduction to business", [["ব্যবসায়ের বৈশিষ্ট্য", "Features of business"]]],
  ["ব্যবসায়ের পরিবেশ", "Business environment", [["পরিবেশের উপাদান", "Parts of the environment"]]],
  ["ব্যবসায়ের আইনগত দিক", "Legal aspects of business", [["ট্রেড লাইসেন্স", "Trade licence"]]],
  ["উদ্যোগ ও উদ্যোক্তা", "Enterprise and entrepreneurs", [["উদ্যোক্তার গুণাবলি", "Qualities of an entrepreneur"]]],
  ["আত্মকর্মসংস্থান", "Self-employment", [["আত্মকর্মসংস্থানের সুযোগ", "Opportunities"]]],
  ["ব্যবসায় সংগঠনের প্রকারভেদ", "Forms of business organisation", [["একমালিকানা ব্যবসায়", "Sole proprietorship"], ["অংশীদারি ব্যবসায়", "Partnership"]]],
  ["যৌথমূলধনী ব্যবসায়", "Joint stock companies", [["কোম্পানির বৈশিষ্ট্য", "Features of a company"]]],
  ["সমবায় সমিতি", "Cooperatives", [["সমবায়ের নীতি", "Principles of cooperatives"]]],
]);
const finance = build("c910-finance", [
  ["অর্থায়নের ধারণা", "Idea of finance", [["অর্থায়নের উৎস", "Sources of finance"]]],
  ["অর্থের সময়মূল্য", "Time value of money", [["সরল ও চক্রবৃদ্ধি সুদ", "Simple and compound interest"]]],
  ["ঝুঁকি ও আয়", "Risk and return", [["ঝুঁকির ধারণা", "Idea of risk"]]],
  ["ব্যাংক ও ব্যাংকিং", "Banks and banking", [["ব্যাংকের কার্যাবলি", "Functions of a bank"]]],
  ["কেন্দ্রীয় ব্যাংক", "The central bank", [["বাংলাদেশ ব্যাংক", "Bangladesh Bank"]]],
  ["বিমা", "Insurance", [["বিমার নীতি", "Principles of insurance"]]],
]);
const geography = build("c910-geography", [
  ["ভূগোল ও পরিবেশ", "Geography and environment", [["ভূগোলের শাখা", "Branches of geography"]]],
  ["মহাবিশ্ব ও আমাদের পৃথিবী", "The universe and our Earth", [["সৌরজগৎ", "The solar system"]]],
  ["পৃথিবীর গতি", "Motions of the Earth", [["আহ্নিক ও বার্ষিক গতি", "Rotation and revolution"]]],
  ["ভূমিরূপ", "Landforms", [["পর্বত ও মালভূমি", "Mountains and plateaus"]]],
  ["বায়ুমণ্ডল", "The atmosphere", [["বায়ুমণ্ডলের স্তর", "Layers of the atmosphere"]]],
  ["বারিমণ্ডল", "The hydrosphere", [["জোয়ার-ভাটা", "Tides"]]],
  ["জনসংখ্যা", "Population", [["জনসংখ্যার ঘনত্ব", "Population density"]]],
  ["বাংলাদেশের ভৌগোলিক বিবরণ", "Geography of Bangladesh", [["নদ-নদী", "Rivers"]]],
]);
const economics = build("c910-economics", [
  ["অর্থনীতি পরিচয়", "Introduction to economics", [["অর্থনীতির সংজ্ঞা", "Definitions of economics"]]],
  ["অর্থনৈতিক ব্যবস্থা", "Economic systems", [["মিশ্র অর্থনীতি", "Mixed economy"]]],
  ["চাহিদা, যোগান ও ভারসাম্য", "Demand, supply and equilibrium", [["চাহিদার বিধি", "Law of demand"]]],
  ["উৎপাদন ও উৎপাদনের উপকরণ", "Production and its factors", [["উৎপাদনের উপকরণ", "Factors of production"]]],
  ["বাজার", "Markets", [["বাজারের প্রকারভেদ", "Kinds of market"]]],
  ["জাতীয় আয়", "National income", [["জিডিপি", "GDP"]]],
  ["অর্থ ও ব্যাংক", "Money and banking", [["অর্থের কার্যাবলি", "Functions of money"]]],
]);
const civics = build("c910-civics", [
  ["পৌরনীতি ও নাগরিকতা", "Civics and citizenship", [["পৌরনীতির পরিধি", "Scope of civics"]]],
  ["নাগরিক ও নাগরিকতা", "Citizens and citizenship", [["নাগরিকতা লাভের পদ্ধতি", "Ways to gain citizenship"]]],
  ["আইন, স্বাধীনতা ও সাম্য", "Law, liberty and equality", [["আইনের উৎস", "Sources of law"]]],
  ["রাষ্ট্র ও সরকারব্যবস্থা", "State and government", [["রাষ্ট্রের উপাদান", "Elements of a state"]]],
  ["বাংলাদেশের সংবিধান", "Constitution of Bangladesh", [["সংবিধানের বৈশিষ্ট্য", "Features of the constitution"]]],
  ["সরকারের অঙ্গ", "Organs of government", [["আইনসভা, শাসন ও বিচার বিভাগ", "Legislature, executive and judiciary"]]],
  ["গণতন্ত্র ও নির্বাচন", "Democracy and elections", [["নির্বাচন কমিশন", "Election Commission"]]],
]);
const history = build("c910-history", [
  ["ইতিহাস পরিচিতি", "Introduction to history", [["ইতিহাসের উপাদান", "Sources of history"]]],
  ["বিশ্বসভ্যতা", "World civilisations", [["প্রাচীন মিশর", "Ancient Egypt"]]],
  ["প্রাচীন বাংলার ইতিহাস", "Ancient Bengal", [["পাল ও সেন যুগ", "Pala and Sena periods"]]],
  ["মধ্যযুগের বাংলা", "Medieval Bengal", [["সুলতানি ও মুঘল আমল", "Sultanate and Mughal periods"]]],
  ["ব্রিটিশ শাসন", "British rule", [["পলাশীর যুদ্ধ", "Battle of Plassey"]]],
  ["ভাষা আন্দোলন ও স্বাধিকার", "Language movement and self-rule", [["১৯৫২ সালের ভাষা আন্দোলন", "The 1952 language movement"]]],
  ["মুক্তিযুদ্ধ", "The liberation war", [["মুক্তিযুদ্ধের ঘটনাপ্রবাহ", "Course of the war"]]],
]);

/* ---------- Class 11–12 ---------- */
const hscBangla = build("hsc-bangla", BN_LIT);
const hscEnglish = build("hsc-english", EN_UNITS([["Voice and narration", "Voice and narration", [["Active and passive", "Active and passive"]]]]));
const hscPhysics = build("hsc-physics", [
  ["ভৌতজগৎ ও পরিমাপ", "Physical world and measurement", [["মাত্রা", "Dimensions"]]],
  ["ভেক্টর", "Vectors", [["ভেক্টরের যোগ", "Vector addition"]]],
  ["গতিবিদ্যা", "Kinematics", [["প্রক্ষেপক", "Projectiles"]]],
  ["নিউটনিয়ান বলবিদ্যা", "Newtonian mechanics", [["কৌণিক ভরবেগ", "Angular momentum"]]],
  ["কাজ, শক্তি ও ক্ষমতা", "Work, energy and power", [["সংরক্ষণশীল বল", "Conservative forces"]]],
  ["মহাকর্ষ ও অভিকর্ষ", "Gravitation", [["মুক্তিবেগ", "Escape velocity"]]],
  ["পদার্থের গাঠনিক ধর্ম", "Structural properties of matter", [["স্থিতিস্থাপকতা", "Elasticity"]]],
  ["পর্যাবৃত্ত গতি", "Periodic motion", [["সরল ছন্দিত গতি", "Simple harmonic motion"]]],
  ["তরঙ্গ", "Waves", [["অগ্রগামী তরঙ্গ", "Progressive waves"]]],
  ["আদর্শ গ্যাস ও গ্যাসের গতিতত্ত্ব", "Ideal gas and kinetic theory", [["গ্যাসের সূত্র", "Gas laws"]]],
]);
const hscChemistry = build("hsc-chemistry", [
  ["ল্যাবরেটরির নিরাপদ ব্যবহার", "Safe use of the laboratory", [["নিরাপত্তা চিহ্ন", "Safety symbols"]]],
  ["গুণগত রসায়ন", "Qualitative chemistry", [["কোয়ান্টাম সংখ্যা", "Quantum numbers"]]],
  ["মৌলের পর্যায়বৃত্ত ধর্ম ও রাসায়নিক বন্ধন", "Periodic properties and bonding", [["সংকরণ", "Hybridisation"]]],
  ["রাসায়নিক পরিবর্তন", "Chemical change", [["রাসায়নিক সাম্যাবস্থা", "Chemical equilibrium"]]],
  ["কর্মমুখী রসায়ন", "Applied chemistry", [["খাদ্য সংরক্ষণ", "Food preservation"]]],
]);
const hscBiology = build("hsc-biology", [
  ["কোষ ও এর গঠন", "The cell and its structure", [["কোষ অঙ্গাণু", "Cell organelles"]]],
  ["কোষ বিভাজন", "Cell division", [["মিয়োসিস", "Meiosis"]]],
  ["কোষ রসায়ন", "Cell chemistry", [["এনজাইম", "Enzymes"]]],
  ["অণুজীব", "Microorganisms", [["ভাইরাস", "Viruses"]]],
  ["শৈবাল ও ছত্রাক", "Algae and fungi", [["ছত্রাকের বৈশিষ্ট্য", "Features of fungi"]]],
  ["উদ্ভিদ শারীরতত্ত্ব", "Plant physiology", [["সালোকসংশ্লেষণ", "Photosynthesis"]]],
  ["জীবপ্রযুক্তি", "Biotechnology", [["রিকম্বিনেন্ট DNA", "Recombinant DNA"]]],
]);
const hscHigherMath = build("hsc-higher-math", [
  ["ম্যাট্রিক্স ও নির্ণায়ক", "Matrices and determinants", [["নির্ণায়কের মান", "Value of a determinant"]]],
  ["ভেক্টর", "Vectors", [["ডট গুণফল", "Dot product"]]],
  ["সরলরেখা", "Straight lines", [["ঢাল", "Slope"]]],
  ["বৃত্ত", "Circles", [["বৃত্তের সমীকরণ", "Equation of a circle"]]],
  ["বিন্যাস ও সমাবেশ", "Permutations and combinations", [["বিন্যাস", "Permutations"]]],
  ["ত্রিকোণমিতিক অনুপাত", "Trigonometric ratios", [["আদর্শ কোণের অনুপাত", "Ratios of standard angles"]]],
  ["অন্তরীকরণ", "Differentiation", [["অন্তরজের সূত্র", "Rules of differentiation"]]],
  ["যোগজীকরণ", "Integration", [["অনির্দিষ্ট যোগজ", "Indefinite integrals"]]],
]);
const hscIct = build("hsc-ict", [
  ["তথ্য ও যোগাযোগ প্রযুক্তি: বিশ্ব ও বাংলাদেশ প্রেক্ষিত", "ICT: world and Bangladesh", [["ভার্চুয়াল রিয়েলিটি", "Virtual reality"]]],
  ["কমিউনিকেশন সিস্টেমস ও নেটওয়ার্কিং", "Communication systems and networking", [["নেটওয়ার্ক টপোলজি", "Network topology"]]],
  ["সংখ্যা পদ্ধতি ও ডিজিটাল ডিভাইস", "Number systems and digital devices", [["বাইনারি সংখ্যা", "Binary numbers"]]],
  ["ওয়েব ডিজাইন পরিচিতি এবং HTML", "Web design and HTML", [["HTML ট্যাগ", "HTML tags"]]],
  ["প্রোগ্রামিং ভাষা", "Programming languages", [["C প্রোগ্রামিং", "C programming"]]],
  ["ডেটাবেজ ম্যানেজমেন্ট সিস্টেম", "Database management systems", [["রিলেশনাল ডেটাবেজ", "Relational databases"]]],
]);
const hscAccounting = build("hsc-accounting", [
  ["হিসাববিজ্ঞান পরিচিতি", "Introduction to accounting", [["হিসাববিজ্ঞানের নীতি", "Accounting principles"]]],
  ["হিসাবের বই", "Books of accounts", [["জাবেদা ও খতিয়ান", "Journal and ledger"]]],
  ["ব্যাংক সমন্বয় বিবরণী", "Bank reconciliation", [["সমন্বয়ের কারণ", "Reasons for differences"]]],
  ["আর্থিক বিবরণী", "Financial statements", [["আয় বিবরণী", "Income statement"]]],
]);
const hscBusiness = build("hsc-business", [
  ["ব্যবসায়ের মৌলিক ধারণা", "Basic ideas of business", [["ব্যবসায়ের উদ্দেশ্য", "Objectives of business"]]],
  ["ব্যবসায় সংগঠনের প্রকারভেদ", "Forms of business organisation", [["যৌথমূলধনী কোম্পানি", "Joint stock companies"]]],
  ["ব্যবস্থাপনার ধারণা", "Idea of management", [["ব্যবস্থাপনার কার্যাবলি", "Functions of management"]]],
  ["পরিকল্পনা ও সংগঠন", "Planning and organising", [["পরিকল্পনার প্রকারভেদ", "Kinds of plans"]]],
]);
const hscFinance = build("hsc-finance", [
  ["অর্থায়ন পরিচিতি", "Introduction to finance", [["অর্থায়নের লক্ষ্য", "Goals of finance"]]],
  ["অর্থের সময়মূল্য", "Time value of money", [["বর্তমান মূল্য", "Present value"]]],
  ["ব্যাংকিং", "Banking", [["বাণিজ্যিক ব্যাংক", "Commercial banks"]]],
  ["বিমা", "Insurance", [["জীবন বিমা", "Life insurance"]]],
]);
const hscEconomics = build("hsc-economics", [
  ["মৌলিক অর্থনৈতিক সমস্যা", "Basic economic problems", [["দুষ্প্রাপ্যতা", "Scarcity"]]],
  ["ভোক্তা ও উৎপাদকের আচরণ", "Consumer and producer behaviour", [["উপযোগ", "Utility"]]],
  ["বাজার", "Markets", [["পূর্ণ প্রতিযোগিতা", "Perfect competition"]]],
  ["সামষ্টিক অর্থনীতি", "Macroeconomics", [["মুদ্রাস্ফীতি", "Inflation"]]],
]);
const hscCivics = build("hsc-civics", [
  ["পৌরনীতি ও সুশাসন", "Civics and good governance", [["সুশাসনের উপাদান", "Elements of good governance"]]],
  ["রাষ্ট্র", "The state", [["সার্বভৌমত্ব", "Sovereignty"]]],
  ["আইন ও স্বাধীনতা", "Law and liberty", [["আইনের শাসন", "Rule of law"]]],
  ["সরকারের প্রকারভেদ", "Forms of government", [["সংসদীয় সরকার", "Parliamentary government"]]],
]);
const hscGeography = build("hsc-geography", [
  ["প্রাকৃতিক ভূগোল", "Physical geography", [["শিলা", "Rocks"]]],
  ["বায়ুমণ্ডল", "The atmosphere", [["বায়ুপ্রবাহ", "Winds"]]],
  ["জলবায়ু", "Climate", [["জলবায়ুর শ্রেণিবিভাগ", "Climate types"]]],
  ["মানব ভূগোল", "Human geography", [["নগরায়ণ", "Urbanisation"]]],
]);

const ALL = [
  physics, chemistry, biology, math, higherMath, ict, bangla2, english2, bgs, bangla1, english1, science, islam, accounting, business, finance, geography, economics, civics, history,
  c8bangla, c8bangla2, c8english, c8math, c8science, c8bgs, c8ict,
  c7bangla, c7english, c7math, c7science, c7bgs, c7ict,
  c6bangla, c6english, c6math, c6science, c6bgs, c6ict,
  c5bangla, c5english, c5math, c5science, c5bgs,
  hscBangla, hscEnglish, hscPhysics, hscChemistry, hscBiology, hscHigherMath, hscIct, hscAccounting, hscBusiness, hscFinance, hscEconomics, hscCivics, hscGeography,
];

export const CHAPTERS: Chapter[] = ALL.flatMap((x) => x.chapters);
export const TOPICS: Topic[] = ALL.flatMap((x) => x.topics);

export const chapterById = new Map(CHAPTERS.map((c) => [c.id, c]));
export const topicById = new Map(TOPICS.map((t) => [t.id, t]));

export function chaptersOf(subjectId: string): Chapter[] {
  return CHAPTERS.filter((c) => c.subjectId === subjectId);
}
export function topicsOf(chapterId: string): Topic[] {
  return TOPICS.filter((t) => t.chapterId === chapterId);
}
