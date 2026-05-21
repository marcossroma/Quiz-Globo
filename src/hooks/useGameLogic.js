import { useState } from "react";
import { questions } from "../data/questions";
import { shuffle } from "../utils/shuffle";

function makeRandomSeed() {
  if (crypto?.randomUUID) return crypto.randomUUID();
  return `${Date.now()}-${Math.random()}`;
}

function getQuestionsForDifficulty(difficulty) {
  const filtered = questions.filter((q) => q.difficulty === difficulty);
  return shuffle(filtered, makeRandomSeed()).slice(0, 5);
}

export default function useGameLogic() {
  const [difficulty, setDifficultyState] = useState("easy");
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [skipsLeft, setSkipsLeft] = useState(3);
  const [roundQuestions, setRoundQuestions] = useState(() => {
    return getQuestionsForDifficulty("easy");
  });

  function setDifficulty(nextDifficulty) {
    setDifficultyState(nextDifficulty);
    setRoundQuestions(getQuestionsForDifficulty(nextDifficulty));
    setLives(3);
    setScore(0);
    setSkipsLeft(3);
    setCurrentIndex(0);
  }

  function checkAnswer(countryName) {
    if (!roundQuestions[currentIndex]) return null;

    const correct = roundQuestions[currentIndex].correct === countryName;

    if (correct) {
      setScore((prev) => prev + 1);
    } else {
      setLives((prev) => prev - 1);
    }

    return correct;
  }

  function nextQuestion() {
    if (currentIndex < roundQuestions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  }

  function skipQuestion() {
    const canAdvance = skipsLeft > 0 && currentIndex < roundQuestions.length - 1;

    if (!canAdvance) return false;

    setSkipsLeft((prev) => Math.max(0, prev - 1));
    setCurrentIndex((prev) => Math.min(prev + 1, roundQuestions.length - 1));

    return true;
  }

  function isGameOver() {
    return lives <= 0 || currentIndex >= roundQuestions.length - 1;
  }

  return {
    difficulty,
    setDifficulty,
    lives,
    score,
    skipsLeft,
    canSkip: skipsLeft > 0 && currentIndex < roundQuestions.length - 1,
    currentQuestion: roundQuestions[currentIndex],
    checkAnswer,
    nextQuestion,
    skipQuestion,
    isGameOver
  };
}
