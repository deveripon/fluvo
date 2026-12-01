import { bilingual, type Item } from "./build";
import { b } from "./author";

/** QST-04: questions read from a figure: a graph, a ray diagram, a circuit and an atom model. */
const withFigure = (item: Item, figure: string): Item => ({ ...item, figure });

const items: Item[] = [
  withFigure(
    b("fig-vt-01", "c910-physics-ch2-t3", 1, "medium", "formula", ["লেখচিত্র অনুযায়ী প্রথম ৪ সেকেন্ডে বস্তুটির ত্বরণ কত?", ["$2.5\\ \\text{m s}^{-2}$", "$5\\ \\text{m s}^{-2}$", "$7.5\\ \\text{m s}^{-2}$", "$10\\ \\text{m s}^{-2}$"], "প্রথম ৪ s এ বেগ $10$ থেকে $30\\ \\text{m s}^{-1}$ হয়েছে। $a = \\dfrac{30 - 10}{4} = 5\\ \\text{m s}^{-2}$, যা ওই অংশের ঢাল।"], ["From the graph, what is the body's acceleration in the first 4 seconds?", ["$2.5\\ \\text{m s}^{-2}$", "$5\\ \\text{m s}^{-2}$", "$7.5\\ \\text{m s}^{-2}$", "$10\\ \\text{m s}^{-2}$"], "In the first 4 s the velocity rises from $10$ to $30\\ \\text{m s}^{-1}$. $a = \\dfrac{30 - 10}{4} = 5\\ \\text{m s}^{-2}$, the slope of that part."], { trap: ["$30 \\div 4 = 7.5$ ভুল; আদিবেগ $10$ বাদ দিতে হবে।", "$30 \\div 4 = 7.5$ is wrong; subtract the starting velocity of $10$."] }),
    "/figures/vt-graph.svg",
  ),
  withFigure(
    b("fig-vt-02", "c910-physics-ch2-t2", 2, "medium", "formula", ["লেখচিত্রে ৪ থেকে ৬ সেকেন্ডের মধ্যে বস্তুটি কত দূরত্ব অতিক্রম করে?", ["$30\\ \\text{m}$", "$45\\ \\text{m}$", "$60\\ \\text{m}$", "$120\\ \\text{m}$"], "এই সময়ে বেগ স্থির $30\\ \\text{m s}^{-1}$। দূরত্ব = লেখচিত্রের নিচের ক্ষেত্রফল $= 30 \\times 2 = 60\\ \\text{m}$।"], ["From the graph, how far does the body travel between 4 and 6 seconds?", ["$30\\ \\text{m}$", "$45\\ \\text{m}$", "$60\\ \\text{m}$", "$120\\ \\text{m}$"], "The velocity is a steady $30\\ \\text{m s}^{-1}$. Distance = area under the graph $= 30 \\times 2 = 60\\ \\text{m}$."]),
    "/figures/vt-graph.svg",
  ),
  withFigure(
    b("fig-vt-03", "c910-physics-ch2-t3", 1, "hard", "conceptual", ["লেখচিত্রের শেষ ২ সেকেন্ডে বস্তুটির মন্দনের মান কত?", ["$10\\ \\text{m s}^{-2}$", "$15\\ \\text{m s}^{-2}$", "$30\\ \\text{m s}^{-2}$", "$60\\ \\text{m s}^{-2}$"], "৬ থেকে ৮ s এ বেগ $30$ থেকে $0$ হয়েছে। $a = \\dfrac{0 - 30}{2} = -15\\ \\text{m s}^{-2}$, তাই মন্দন $15\\ \\text{m s}^{-2}$।"], ["What is the body's deceleration in the last 2 seconds of the graph?", ["$10\\ \\text{m s}^{-2}$", "$15\\ \\text{m s}^{-2}$", "$30\\ \\text{m s}^{-2}$", "$60\\ \\text{m s}^{-2}$"], "From 6 to 8 s the velocity falls from $30$ to $0$. $a = \\dfrac{0 - 30}{2} = -15\\ \\text{m s}^{-2}$, so the deceleration is $15\\ \\text{m s}^{-2}$."]),
    "/figures/vt-graph.svg",
  ),
  withFigure(
    b("fig-mirror-01", "c910-physics-ch8-t3", 2, "medium", "conceptual", ["চিত্রে বস্তু AB অবতল দর্পণের বক্রতার কেন্দ্রের (C) বাইরে রাখা। প্রতিবিম্ব A′B′ কেমন?", ["অবাস্তব, সোজা ও বিবর্ধিত", "বাস্তব, উল্টো ও বিবর্ধিত", "বাস্তব, উল্টো ও খর্বিত", "অবাস্তব, উল্টো ও সমান"], "বস্তু C-এর বাইরে থাকলে প্রতিবিম্ব C ও F-এর মাঝে গঠিত হয়: বাস্তব, উল্টো ও বস্তুর চেয়ে ছোট। চিত্রেও A′B′ উল্টো ও ছোট।"], ["In the figure, object AB is beyond the centre of curvature (C) of a concave mirror. What is the image A′B′ like?", ["Virtual, upright and magnified", "Real, inverted and magnified", "Real, inverted and diminished", "Virtual, inverted and the same size"], "With the object beyond C, the image forms between C and F: real, inverted and smaller than the object. The figure shows A′B′ inverted and smaller."]),
    "/figures/concave-mirror.svg",
  ),
  withFigure(
    b("fig-circuit-01", "c910-physics-ch11-t2", 1, "easy", "formula", ["চিত্রের বর্তনীতে অ্যামিটারের পাঠ কত?", ["$0.5\\ \\text{A}$", "$1.2\\ \\text{A}$", "$2\\ \\text{A}$", "$5\\ \\text{A}$"], "শ্রেণি সংযোগে তুল্য রোধ $4 + 6 = 10\\ \\Omega$। $I = \\dfrac{V}{R} = \\dfrac{12}{10} = 1.2\\ \\text{A}$।"], ["What does the ammeter read in the circuit shown?", ["$0.5\\ \\text{A}$", "$1.2\\ \\text{A}$", "$2\\ \\text{A}$", "$5\\ \\text{A}$"], "In series the equivalent resistance is $4 + 6 = 10\\ \\Omega$. $I = \\dfrac{V}{R} = \\dfrac{12}{10} = 1.2\\ \\text{A}$."]),
    "/figures/series-circuit.svg",
  ),
  withFigure(
    b("fig-circuit-02", "c910-physics-ch11-t2", 2, "medium", "formula", ["চিত্রের বর্তনীতে $6\\ \\Omega$ রোধের দুই প্রান্তের বিভব পার্থক্য কত?", ["$4.8\\ \\text{V}$", "$6\\ \\text{V}$", "$7.2\\ \\text{V}$", "$12\\ \\text{V}$"], "প্রবাহ $1.2\\ \\text{A}$ (শ্রেণি সংযোগে সব রোধে একই)। $V = IR = 1.2 \\times 6 = 7.2\\ \\text{V}$। বাকি $4.8\\ \\text{V}$ থাকে $4\\ \\Omega$ রোধে।"], ["In the circuit shown, what is the potential difference across the $6\\ \\Omega$ resistor?", ["$4.8\\ \\text{V}$", "$6\\ \\text{V}$", "$7.2\\ \\text{V}$", "$12\\ \\text{V}$"], "The current is $1.2\\ \\text{A}$ (the same through every resistor in series). $V = IR = 1.2 \\times 6 = 7.2\\ \\text{V}$; the other $4.8\\ \\text{V}$ is across the $4\\ \\Omega$ resistor."], { trap: ["$4.8\\ \\text{V}$ হলো $4\\ \\Omega$ রোধের বিভব পার্থক্য।", "$4.8\\ \\text{V}$ is the voltage across the $4\\ \\Omega$ resistor."] }),
    "/figures/series-circuit.svg",
  ),
  withFigure(
    b("fig-atom-01", "c910-chemistry-ch3-t2", 2, "easy", "conceptual", ["চিত্রের পরমাণুটির যোজ্যতাস্তরে কয়টি ইলেকট্রন আছে?", ["১টি", "২টি", "৭টি", "১৭টি"], "ইলেকট্রন বিন্যাস ২, ৮, ৭; সবচেয়ে বাইরের স্তরে ৭টি ইলেকট্রন।"], ["How many electrons are in the outermost shell of the atom shown?", ["1", "2", "7", "17"], "The arrangement is 2, 8, 7; the outermost shell has 7 electrons."]),
    "/figures/atom-model.svg",
  ),
  withFigure(
    b("fig-atom-02", "c910-chemistry-ch3-t1", 1, "medium", "conceptual", ["চিত্রের পরমাণুটি কোন মৌলের?", ["সোডিয়াম", "ক্লোরিন", "আর্গন", "সালফার"], "নিউক্লিয়াসে ১৭টি প্রোটন, তাই পারমাণবিক সংখ্যা ১৭: ক্লোরিন।"], ["Which element is the atom shown?", ["Sodium", "Chlorine", "Argon", "Sulfur"], "The nucleus has 17 protons, so the atomic number is 17: chlorine."]),
    "/figures/atom-model.svg",
  ),
];

export const FIGURE_QUESTIONS = bilingual(items);
