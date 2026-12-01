import type { Bilingual, ConceptCard } from "@plusmcq/contracts";
import { QUESTIONS } from "./questions";
import { TOPICS } from "./syllabus";

/** One concept card per topic, opened when a student answers wrong (WRL-01). */
type Seed = [topicId: string, title: Bilingual, body: Bilingual, formula?: string, videoMinutes?: number];

const SEEDS: Seed[] = [
  ["c910-physics-ch1-t1", { bn: "মৌলিক ও লব্ধ রাশি", en: "Fundamental and derived quantities" },
    { bn: "যে রাশি অন্য রাশির ওপর নির্ভর করে না সেটি মৌলিক রাশি। SI পদ্ধতিতে সাতটি: দৈর্ঘ্য, ভর, সময়, তাপমাত্রা, তড়িৎ প্রবাহ, দীপন তীব্রতা ও পদার্থের পরিমাণ। বাকি সব রাশি, যেমন বেগ, বল, কাজ, এদের গুণ-ভাগ থেকে তৈরি, তাই লব্ধ রাশি।", en: "A fundamental quantity does not depend on any other. SI has seven: length, mass, time, temperature, electric current, luminous intensity and amount of substance. Everything else, such as velocity, force and work, is built from these and is derived." }],
  ["c910-physics-ch1-t2", { bn: "পরিমাপের একক", en: "Units of measurement" },
    { bn: "প্রতিটি মৌলিক রাশির একটি SI একক আছে: মিটার, কিলোগ্রাম, সেকেন্ড, কেলভিন, অ্যাম্পিয়ার, ক্যান্ডেলা ও মোল।", en: "Each fundamental quantity has an SI unit: metre, kilogram, second, kelvin, ampere, candela and mole." }],
  ["c910-physics-ch1-t3", { bn: "ভার্নিয়ার ধ্রুবক", en: "Vernier constant" },
    { bn: "ভার্নিয়ার ধ্রুবক হলো প্রধান স্কেলের এক ঘর ও ভার্নিয়ার স্কেলের এক ঘরের পার্থক্য। এটি যন্ত্রের সবচেয়ে ছোট পরিমাপ নির্দেশ করে।", en: "The vernier constant is the difference between one main-scale division and one vernier division. It is the smallest length the instrument can read." }, "VC = \\dfrac{s}{n}"],
  ["c910-physics-ch2-t2", { bn: "দ্রুতি বনাম বেগ", en: "Speed versus velocity" },
    { bn: "দ্রুতি কেবল মান বোঝায় (স্কেলার), বেগ মান ও দিক দুটোই বোঝায় (ভেক্টর)। দিক বদলালে দ্রুতি একই থাকলেও বেগ বদলে যায়।", en: "Speed has only size (scalar); velocity has size and direction (vector). If the direction changes, velocity changes even when speed stays the same." }, undefined, 3],
  ["c910-physics-ch2-t3", { bn: "ত্বরণ", en: "Acceleration" },
    { bn: "সময়ের সাথে বেগ পরিবর্তনের হারই ত্বরণ। বেগ-সময় লেখচিত্রের ঢাল ত্বরণ দেয়।", en: "Acceleration is the rate of change of velocity. The slope of a velocity–time graph gives the acceleration." }, "a = \\dfrac{v - u}{t}"],
  ["c910-physics-ch2-t4", { bn: "গতির তিনটি সমীকরণ", en: "The three equations of motion" },
    { bn: "সুষম ত্বরণে চলমান বস্তুর জন্য: $v = u + at$, $s = ut + \\tfrac{1}{2}at^2$, $v^2 = u^2 + 2as$। স্থির অবস্থান থেকে শুরু হলে $u = 0$ বসাও।", en: "For uniform acceleration: $v = u + at$, $s = ut + \\tfrac{1}{2}at^2$, $v^2 = u^2 + 2as$. Starting from rest means $u = 0$." }, "v = u + at", 4],
  ["c910-physics-ch2-t5", { bn: "পড়ন্ত বস্তু", en: "Falling bodies" },
    { bn: "বায়ুর বাধা না থাকলে সব বস্তু একই ত্বরণে ($g \\approx 9.8\\ \\text{m s}^{-2}$) পড়ে। গতির সমীকরণে $a$ এর জায়গায় $g$ বসাও।", en: "Without air resistance every body falls with the same acceleration ($g \\approx 9.8\\ \\text{m s}^{-2}$). Use the equations of motion with $a = g$." }, "h = \\tfrac{1}{2}gt^2"],
  ["c910-physics-ch3-t1", { bn: "নিউটনের তিনটি সূত্র", en: "Newton's three laws" },
    { bn: "প্রথম সূত্র: জড়তা। দ্বিতীয় সূত্র: বল = ভর × ত্বরণ। তৃতীয় সূত্র: প্রত্যেক ক্রিয়ার সমান ও বিপরীত প্রতিক্রিয়া আছে, যা ভিন্ন বস্তুর উপর কাজ করে।", en: "First law: inertia. Second law: force = mass × acceleration. Third law: every action has an equal and opposite reaction acting on a different body." }, "F = ma", 5],
  ["c910-physics-ch3-t2", { bn: "ভরবেগ", en: "Momentum" },
    { bn: "ভরবেগ = ভর × বেগ। এটি ভেক্টর রাশি, একক $\\text{kg m s}^{-1}$।", en: "Momentum = mass × velocity. It is a vector with unit $\\text{kg m s}^{-1}$." }, "p = mv"],
  ["c910-physics-ch3-t3", { bn: "ঘর্ষণ", en: "Friction" },
    { bn: "দুটি তলের আপেক্ষিক গতির বিপরীতে যে বল কাজ করে তা ঘর্ষণ। এটি যন্ত্রের ক্ষয় ঘটায়, আবার হাঁটা, লেখা ও গাড়ি থামানো ঘর্ষণ ছাড়া সম্ভব নয়।", en: "Friction opposes relative motion between surfaces. It wears machines down, yet walking, writing and braking are impossible without it." }],
  ["c910-physics-ch4-t1", { bn: "কাজ", en: "Work" },
    { bn: "বল প্রয়োগে বস্তুর সরণ হলে কাজ হয়। কাজ = বল × বলের দিকে সরণ। একক জুল।", en: "Work is done when a force moves a body. Work = force × displacement in the direction of the force. Unit: joule." }, "W = Fs"],
  ["c910-physics-ch4-t2", { bn: "গতিশক্তি ও বিভব শক্তি", en: "Kinetic and potential energy" },
    { bn: "গতিশক্তি $\\tfrac{1}{2}mv^2$, তাই বেগ দ্বিগুণ হলে শক্তি চারগুণ। বিভব শক্তি $mgh$, উচ্চতার সাথে সরাসরি বাড়ে।", en: "Kinetic energy is $\\tfrac{1}{2}mv^2$, so doubling speed quadruples it. Potential energy is $mgh$ and grows directly with height." }, "E_k = \\tfrac{1}{2}mv^2", 3],
  ["c910-physics-ch4-t3", { bn: "ক্ষমতা", en: "Power" },
    { bn: "একক সময়ে কৃত কাজই ক্ষমতা। একক ওয়াট; $1\\ \\text{W} = 1\\ \\text{J s}^{-1}$।", en: "Power is work done per unit time. Unit: watt; $1\\ \\text{W} = 1\\ \\text{J s}^{-1}$." }, "P = \\dfrac{W}{t}"],
  ["c910-physics-ch5-t1", { bn: "ঘনত্ব", en: "Density" }, { bn: "একক আয়তনের ভরই ঘনত্ব। পানির ঘনত্ব $1000\\ \\text{kg m}^{-3}$।", en: "Density is mass per unit volume. Water: $1000\\ \\text{kg m}^{-3}$." }, "\\rho = \\dfrac{m}{V}"],
  ["c910-physics-ch5-t2", { bn: "চাপ", en: "Pressure" }, { bn: "একক ক্ষেত্রফলের উপর লম্বভাবে প্রযুক্ত বলই চাপ। একক প্যাসকেল ($\\text{N m}^{-2}$)।", en: "Pressure is force per unit area acting at right angles. Unit: pascal ($\\text{N m}^{-2}$)." }, "P = \\dfrac{F}{A}"],
  ["c910-physics-ch5-t3", { bn: "আর্কিমিডিসের নীতি", en: "Archimedes' principle" }, { bn: "তরলে নিমজ্জিত বস্তু অপসারিত তরলের ওজনের সমান ঊর্ধ্বমুখী বল (প্লবতা) অনুভব করে।", en: "A body in a fluid feels an upward force (buoyancy) equal to the weight of fluid it displaces." }, "F_b = V\\rho g"],
  ["c910-physics-ch6-t1", { bn: "তাপমাত্রিক স্কেল", en: "Temperature scales" }, { bn: "কেলভিন স্কেল পরম শূন্য ($0\\ \\text{K}$) থেকে শুরু। পানির ত্রৈধ বিন্দু $273.16\\ \\text{K}$।", en: "The kelvin scale starts at absolute zero. The triple point of water is $273.16\\ \\text{K}$." }, "T = \\theta + 273"],
  ["c910-physics-ch7-t1", { bn: "তরঙ্গের সমীকরণ", en: "The wave equation" }, { bn: "তরঙ্গবেগ = কম্পাঙ্ক × তরঙ্গদৈর্ঘ্য।", en: "Wave speed = frequency × wavelength." }, "v = f\\lambda"],
  ["c910-physics-ch7-t2", { bn: "শব্দের বেগ", en: "Speed of sound" }, { bn: "শব্দ চলতে মাধ্যম লাগে। কঠিনে সবচেয়ে দ্রুত, তারপর তরল, তারপর বায়বীয়; শূন্যস্থানে চলে না।", en: "Sound needs a medium. Fastest in solids, then liquids, then gases; it cannot travel in a vacuum." }],
  ["c910-physics-ch7-t3", { bn: "শ্রাব্যতার সীমা", en: "Range of hearing" }, { bn: "মানুষ $20$ থেকে $20,000\\ \\text{Hz}$ পর্যন্ত শুনতে পায়।", en: "Humans hear from $20$ to $20,000\\ \\text{Hz}$." }],
  ["c910-physics-ch8-t2", { bn: "সমতল দর্পণের প্রতিবিম্ব", en: "Images in a plane mirror" }, { bn: "অবাস্তব, সোজা, সমান আকার, দর্পণের পেছনে সমান দূরত্বে; ডান-বাম উল্টে যায়।", en: "Virtual, upright, same size, as far behind the mirror as the object is in front; left and right swap." }],
  ["c910-physics-ch8-t3", { bn: "গোলীয় দর্পণ", en: "Spherical mirrors" }, { bn: "ফোকাস দূরত্ব বক্রতার ব্যাসার্ধের অর্ধেক।", en: "The focal length is half the radius of curvature." }, "f = \\dfrac{r}{2}"],
  ["c910-physics-ch9-t2", { bn: "পূর্ণ অভ্যন্তরীণ প্রতিফলন", en: "Total internal reflection" }, { bn: "ঘন থেকে হালকা মাধ্যমে আলো যাওয়ার সময় আপতন কোণ সংকট কোণের বেশি হলে আলো পুরোটা ফিরে আসে।", en: "When light goes from a denser to a lighter medium at more than the critical angle, it all reflects back." }, undefined, 4],
  ["c910-physics-ch9-t3", { bn: "লেন্সের ক্ষমতা", en: "Power of a lens" }, { bn: "ক্ষমতা ফোকাস দূরত্বের (মিটারে) বিপরীত; একক ডায়াপ্টার।", en: "Power is the reciprocal of focal length in metres; unit: dioptre." }, "P = \\dfrac{1}{f}"],
  ["c910-physics-ch10-t1", { bn: "আধান", en: "Charge" }, { bn: "আধানের একক কুলম্ব। এক অ্যাম্পিয়ার প্রবাহ এক সেকেন্ডে এক কুলম্ব আধান বহন করে।", en: "Charge is measured in coulombs. One ampere carries one coulomb per second." }, "Q = It"],
  ["c910-physics-ch11-t1", { bn: "ওহমের সূত্র", en: "Ohm's law" }, { bn: "তাপমাত্রা স্থির থাকলে পরিবাহীর প্রবাহ বিভব পার্থক্যের সমানুপাতিক।", en: "At constant temperature, current through a conductor is proportional to the voltage across it." }, "V = IR", 3],
  ["c910-physics-ch11-t2", { bn: "রোধের সন্নিবেশ", en: "Combining resistors" }, { bn: "শ্রেণিতে রোধ যোগ হয়। সমান্তরালে বিপরীতগুলো যোগ হয়, তাই তুল্য রোধ সবচেয়ে ছোট রোধের চেয়েও কম।", en: "In series, resistances add. In parallel, their reciprocals add, so the total is smaller than the smallest resistor." }, "\\dfrac{1}{R_p} = \\dfrac{1}{R_1} + \\dfrac{1}{R_2}"],
  ["c910-physics-ch11-t3", { bn: "বিদ্যুৎ বিল", en: "Paying for electricity" }, { bn: "এক কিলোওয়াট-ঘণ্টা (এক ইউনিট) = $3.6 \\times 10^6$ জুল।", en: "One kilowatt-hour (one unit) = $3.6 \\times 10^6$ joules." }],
  ["c910-physics-ch12-t2", { bn: "ট্রান্সফরমার", en: "Transformers" }, { bn: "পরিবর্তনশীল চৌম্বক ফ্লাক্স দিয়ে বিভব বাড়ায় বা কমায়; তাই কেবল AC তে কাজ করে।", en: "It raises or lowers voltage using a changing magnetic flux, so it only works with AC." }],
  ["c910-physics-ch13-t1", { bn: "তেজস্ক্রিয়তা", en: "Radioactivity" }, { bn: "আলফা (ধনাত্মক), বিটা (ঋণাত্মক) ও গামা (আধানহীন) রশ্মি। বেকেরেল ১৮৯৬ সালে আবিষ্কার করেন।", en: "Alpha (positive), beta (negative) and gamma (neutral) radiation. Discovered by Becquerel in 1896." }],
  ["c910-chemistry-ch3-t1", { bn: "পারমাণবিক সংখ্যা ও ভর সংখ্যা", en: "Atomic and mass number" }, { bn: "পারমাণবিক সংখ্যা = প্রোটন সংখ্যা। ভর সংখ্যা = প্রোটন + নিউট্রন।", en: "Atomic number = protons. Mass number = protons + neutrons." }],
  ["c910-chemistry-ch3-t2", { bn: "ইলেকট্রন বিন্যাস", en: "Electron configuration" }, { bn: "ইলেকট্রন কম শক্তির অরবিটাল থেকে ভরতে থাকে: 1s, 2s, 2p, 3s, 3p, 4s, 3d …", en: "Electrons fill the lowest energy orbitals first: 1s, 2s, 2p, 3s, 3p, 4s, 3d …" }],
  ["c910-chemistry-ch4-t1", { bn: "গ্রুপ ও পর্যায়", en: "Groups and periods" }, { bn: "সর্ববহিঃস্থ স্তরের ইলেকট্রন সংখ্যা গ্রুপ ঠিক করে; শক্তিস্তরের সংখ্যা পর্যায় ঠিক করে।", en: "Outer-shell electrons decide the group; the number of shells decides the period." }],
  ["c910-chemistry-ch4-t2", { bn: "নিষ্ক্রিয় গ্যাস", en: "Noble gases" }, { bn: "গ্রুপ ১৮ এর মৌলগুলোর বাইরের স্তর পূর্ণ, তাই এরা খুব কম বিক্রিয়া করে।", en: "Group 18 elements have full outer shells and rarely react." }],
  ["c910-chemistry-ch5-t1", { bn: "আয়নিক বন্ধন", en: "Ionic bonding" }, { bn: "ধাতু ইলেকট্রন দেয়, অধাতু নেয়; বিপরীত আধানের আয়নের আকর্ষণই আয়নিক বন্ধন।", en: "A metal gives electrons, a non-metal takes them; the attraction between opposite ions is the ionic bond." }],
  ["c910-chemistry-ch5-t2", { bn: "সমযোজী বন্ধন", en: "Covalent bonding" }, { bn: "দুটি অধাতু ইলেকট্রন ভাগাভাগি করে। এসব যৌগ সাধারণত বিদ্যুৎ পরিবহন করে না।", en: "Two non-metals share electrons. Such compounds usually do not conduct electricity." }],
  ["c910-chemistry-ch6-t1", { bn: "মোল", en: "The mole" }, { bn: "এক মোলে $6.022 \\times 10^{23}$টি কণা থাকে।", en: "One mole contains $6.022 \\times 10^{23}$ particles." }, "N = n \\times N_A"],
  ["c910-chemistry-ch6-t2", { bn: "মোলার ভর", en: "Molar mass" }, { bn: "আণবিক ভর গ্রামে প্রকাশ করলে এক মোলের ভর পাওয়া যায়।", en: "The molecular mass in grams is the mass of one mole." }, "n = \\dfrac{m}{M}"],
  ["c910-chemistry-ch9-t1", { bn: "pH স্কেল", en: "The pH scale" }, { bn: "pH < 7 অম্লীয়, = 7 নিরপেক্ষ, > 7 ক্ষারীয়।", en: "pH < 7 acidic, = 7 neutral, > 7 basic." }],
  ["c910-chemistry-ch10-t2", { bn: "মরিচা", en: "Rusting" }, { bn: "লোহা, অক্সিজেন ও পানি মিলে আর্দ্র ফেরিক অক্সাইড তৈরি হয়। রং বা গ্যালভানাইজিং দিয়ে ঠেকানো যায়।", en: "Iron, oxygen and water form hydrated iron(III) oxide. Paint or galvanising prevents it." }],
  ["c910-biology-ch2-t1", { bn: "কোষের অঙ্গাণু", en: "Cell organelles" }, { bn: "মাইটোকন্ড্রিয়া শক্তি দেয়, ক্লোরোপ্লাস্ট খাদ্য তৈরি করে, রাইবোসোম প্রোটিন বানায়।", en: "Mitochondria release energy, chloroplasts make food, ribosomes build proteins." }],
  ["c910-biology-ch3-t2", { bn: "মিয়োসিস", en: "Meiosis" }, { bn: "দুই ধাপে বিভাজন, চারটি অপত্য কোষ, প্রতিটিতে অর্ধেক ক্রোমোসোম। জননকোষ তৈরিতে হয়।", en: "Two divisions, four daughter cells, each with half the chromosomes. It makes sex cells." }],
  ["c910-biology-ch4-t1", { bn: "সালোকসংশ্লেষণ", en: "Photosynthesis" }, { bn: "ক্লোরোপ্লাস্টে সূর্যালোক, পানি ও $\\text{CO}_2$ থেকে শর্করা ও অক্সিজেন তৈরি হয়।", en: "In chloroplasts, light, water and $\\text{CO}_2$ make sugar and oxygen." }, "6CO_2 + 6H_2O \\rightarrow C_6H_{12}O_6 + 6O_2"],
  ["c910-biology-ch5-t1", { bn: "ভিটামিন", en: "Vitamins" }, { bn: "B ও C পানিতে দ্রবণীয়; A, D, E, K চর্বিতে দ্রবণীয়।", en: "B and C dissolve in water; A, D, E and K dissolve in fat." }],
  ["c910-biology-ch5-t2", { bn: "পরিপাক তন্ত্র", en: "Digestive system" }, { bn: "যকৃৎ সবচেয়ে বড় গ্রন্থি, পিত্তরস তৈরি করে যা চর্বি পরিপাকে সাহায্য করে।", en: "The liver, the largest gland, makes bile that helps digest fat." }],
  ["c910-biology-ch6-t1", { bn: "রক্ত", en: "Blood" }, { bn: "লোহিত কণিকা অক্সিজেন বহন করে, শ্বেত কণিকা রোগ প্রতিরোধ করে, অণুচক্রিকা রক্ত জমাট বাঁধায়।", en: "Red cells carry oxygen, white cells fight infection, platelets help clotting." }],
  ["c910-biology-ch12-t1", { bn: "ক্রোমোসোম ও DNA", en: "Chromosomes and DNA" }, { bn: "মানুষের দেহকোষে ২৩ জোড়া (৪৬টি) ক্রোমোসোম; জননকোষে ২৩টি।", en: "Human body cells have 23 pairs (46) of chromosomes; sex cells have 23." }],
  ["c910-math-ch2-t2", { bn: "শক্তি সেট", en: "Power sets" }, { bn: "$n$ উপাদানের সেটের শক্তি সেটে $2^n$টি উপসেট থাকে, ফাঁকা সেট ও সেটটি নিজেও তার মধ্যে।", en: "A set with $n$ elements has $2^n$ subsets, including the empty set and itself." }, "|P(A)| = 2^n"],
  ["c910-math-ch3-t1", { bn: "বীজগাণিতিক সূত্র", en: "Algebraic identities" }, { bn: "$(a+b)^2 = a^2 + 2ab + b^2$, $a^2 - b^2 = (a+b)(a-b)$। $x + \\tfrac{1}{x}$ জানা থাকলে বর্গ করে $x^2 + \\tfrac{1}{x^2}$ পাওয়া যায়।", en: "$(a+b)^2 = a^2 + 2ab + b^2$ and $a^2 - b^2 = (a+b)(a-b)$. Square $x + \\tfrac{1}{x}$ to find $x^2 + \\tfrac{1}{x^2}$." }, "a^2 - b^2 = (a+b)(a-b)", 4],
  ["c910-math-ch4-t2", { bn: "লগারিদম", en: "Logarithms" }, { bn: "$\\log_a x = y$ মানে $a^y = x$।", en: "$\\log_a x = y$ means $a^y = x$." }],
  ["c910-math-ch9-t1", { bn: "ত্রিকোণমিতিক অভেদ", en: "Trigonometric identities" }, { bn: "যেকোনো কোণের জন্য $\\sin^2\\theta + \\cos^2\\theta = 1$।", en: "For any angle, $\\sin^2\\theta + \\cos^2\\theta = 1$." }],
  ["c910-math-ch13-t1", { bn: "সমান্তর ধারা", en: "Arithmetic series" }, { bn: "$n$তম পদ $= a + (n-1)d$।", en: "The $n$th term is $a + (n-1)d$." }, "t_n = a + (n-1)d"],
  ["c910-math-ch8-t1", { bn: "বৃত্তের পরিধি ও ক্ষেত্রফল", en: "Circle formulas" }, { bn: "পরিধি $2\\pi r$, ক্ষেত্রফল $\\pi r^2$।", en: "Circumference $2\\pi r$, area $\\pi r^2$." }],
  ["c910-bangla-2-ch3-t1", { bn: "কর্মধারয় সমাস", en: "Karmadharaya compounds" }, { bn: "উপমান কর্মধারয়ে সাধারণ ধর্ম থাকে (তুষারশুভ্র); উপমিত কর্মধারয়ে থাকে না (চাঁদমুখ); রূপকে ‘রূপ’ অর্থে অভেদ কল্পনা (বিষাদসিন্ধু)।", en: "Upaman keeps the shared quality (tusharshubhro); upamit drops it (chandmukh); rupak treats both as one (bishadsindhu)." }],
]

export const CONCEPTS: ConceptCard[] = SEEDS.map(([topicId, title, body, formula, videoMinutes]) => ({
  id: `cc-${topicId}`,
  topicId,
  title,
  body,
  formula,
  videoMinutes,
}));

/**
 * Topics without a hand-written card get one built from the bank: the explanations of the
 * topic's first verified questions, in each version, under the topic's name.
 */
const written = new Set(CONCEPTS.map((c) => c.topicId));
for (const topic of TOPICS) {
  if (written.has(topic.id)) continue;
  const bn = QUESTIONS.filter((q) => q.topicId === topic.id && q.verified && q.version === "bn").slice(0, 2);
  if (!bn.length) continue;
  const en = QUESTIONS.filter((q) => q.topicId === topic.id && q.verified && q.version === "en").slice(0, 2);
  CONCEPTS.push({
    id: `cc-${topic.id}`,
    topicId: topic.id,
    title: topic.name,
    body: { bn: bn.map((q) => q.explanation).join(" "), en: (en.length ? en : bn).map((q) => q.explanation).join(" ") },
  });
}

export const conceptById = new Map(CONCEPTS.map((c) => [c.id, c]));

/** Chapter recap cards (SYL-07): formulas and facts on one screen. */
export const CHAPTER_SUMMARIES: Record<string, { points: Bilingual[]; formulas: string[] }> = {
  "c910-physics-ch2": {
    points: [
      { bn: "দ্রুতি স্কেলার, বেগ ভেক্টর।", en: "Speed is scalar, velocity is vector." },
      { bn: "বেগ-সময় লেখচিত্রের ঢাল = ত্বরণ, ক্ষেত্রফল = দূরত্ব।", en: "Slope of v–t graph = acceleration; area = distance." },
      { bn: "মুক্তভাবে পড়ন্ত বস্তুর ত্বরণ $g = 9.8\\ \\text{m s}^{-2}$।", en: "Free-fall acceleration $g = 9.8\\ \\text{m s}^{-2}$." },
    ],
    formulas: ["v = u + at", "s = ut + \\tfrac{1}{2}at^2", "v^2 = u^2 + 2as", "h = \\tfrac{1}{2}gt^2"],
  },
  "c910-physics-ch3": {
    points: [
      { bn: "প্রথম সূত্র জড়তার ধারণা দেয়।", en: "The first law gives the idea of inertia." },
      { bn: "ক্রিয়া ও প্রতিক্রিয়া ভিন্ন বস্তুর উপর কাজ করে।", en: "Action and reaction act on different bodies." },
    ],
    formulas: ["F = ma", "p = mv", "F = \\dfrac{\\Delta p}{t}"],
  },
  "c910-physics-ch4": {
    points: [{ bn: "বেগ দ্বিগুণ হলে গতিশক্তি চারগুণ।", en: "Double the speed, four times the kinetic energy." }],
    formulas: ["W = Fs", "E_k = \\tfrac{1}{2}mv^2", "E_p = mgh", "P = \\dfrac{W}{t}"],
  },
  "c910-physics-ch11": {
    points: [{ bn: "সমান্তরালে তুল্য রোধ সবচেয়ে ছোট রোধের চেয়েও কম।", en: "Parallel resistance is below the smallest resistor." }],
    formulas: ["V = IR", "R_s = R_1 + R_2", "\\dfrac{1}{R_p} = \\dfrac{1}{R_1} + \\dfrac{1}{R_2}", "W = VIt"],
  },
  "c910-chemistry-ch6": {
    points: [{ bn: "১ মোল = $6.022 \\times 10^{23}$টি কণা।", en: "1 mole = $6.022 \\times 10^{23}$ particles." }],
    formulas: ["n = \\dfrac{m}{M}", "N = nN_A"],
  },
  "c910-math-ch3": {
    points: [{ bn: "বর্গ ও বর্গের অন্তরের সূত্র মুখস্থ রাখো।", en: "Keep the square and difference-of-squares identities handy." }],
    formulas: ["(a+b)^2 = a^2 + 2ab + b^2", "(a-b)^2 = a^2 - 2ab + b^2", "a^2 - b^2 = (a+b)(a-b)"],
  },
};
