/*
 * What and why: short makers for the blocks chapters are written in, so a rule reads close to how
 * it looks on screen: S("Mitu"), V("writes"), O("code").
 */

import type { Block } from "@/lib/grammar";

export const S = (w = "", en = "Subject", bn = "কর্তা"): Block => ["subject", en, bn, w];
export const V = (w = "", en = "Verb", bn = "ক্রিয়া"): Block => ["verb", en, bn, w];
export const O = (w = "", en = "Object", bn = "কর্ম"): Block => ["object", en, bn, w];
export const H = (w = "", en = "Helper", bn = "সাহায্যকারী ক্রিয়া"): Block => ["helper", en, bn, w];
export const NOT: Block = ["not", "not", "না", "not"];
export const C = (w = "", en = "Complement", bn = "কেমন বা কী"): Block => ["extra", en, bn, w];
export const PLACE = (w = ""): Block => ["extra", "Place", "স্থান", w];
export const TIME = (w = ""): Block => ["extra", "Time", "সময়", w];
export const WH = (w = ""): Block => ["extra", "Wh-word", "প্রশ্নশব্দ", w];
export const X = (w = "", en = "", bn = ""): Block => ["extra", en, bn, w];
/** The word the chapter is about (an article, a preposition, a modal), outlined so it stands out. */
export const KEY = (w = "", en = "", bn = ""): Block => ["key", en, bn, w];
