import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GrammarQuizPlayer } from "@/features/vocab/grammar/quiz-player";
import { GRAMMAR_GAMES, isGrammarGame } from "@/features/vocab/grammar/quiz";

export const metadata: Metadata = { title: "Grammar game" };

export function generateStaticParams() {
  return GRAMMAR_GAMES.map((game) => ({ game }));
}

/** /quiz/<game>: an endless grammar game (tense, verbs, idioms, mistakes). */
export default async function QuizPage({ params }: { params: Promise<{ game: string }> }) {
  const { game } = await params;
  if (!isGrammarGame(game)) notFound();
  return <GrammarQuizPlayer game={game} />;
}
