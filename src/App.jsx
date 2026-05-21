import { useCallback, useState } from "react";
import Globe from "./components/Globe";
import DifficultySelector from "./components/DifficultySelector";
import ModalConfirm from "./components/ModalConfirm";
import Ranking from "./components/Ranking";
import useGameLogic from "./hooks/useGameLogic";
import "./App.css";

export default function App() {
  const {
    difficulty,
    setDifficulty,
    lives,
    score,
    skipsLeft,
    canSkip,
    currentQuestion,
    checkAnswer,
    nextQuestion,
    skipQuestion
  } = useGameLogic();

  const [modalData, setModalData] = useState(null);
  const [selectedCountry, setSelectedCountry] = useState(null);

  const handleCountrySelect = useCallback((countryName) => {
    if (!currentQuestion) return;
    setSelectedCountry(countryName);
  }, [currentQuestion]);

  function confirmCountrySelect() {
    if (!currentQuestion || !selectedCountry) return;

    const isCorrect = checkAnswer(selectedCountry);

    setModalData({
      selected: selectedCountry,
      isCorrect,
      correctAnswer: currentQuestion.correct
    });
    setSelectedCountry(null);
  }

  function cancelCountrySelect() {
    setSelectedCountry(null);
  }

  function handleNext() {
    setModalData(null);
    nextQuestion();
  }

  function handleSkipQuestion() {
    const skipped = skipQuestion();

    if (skipped) {
      setSelectedCountry(null);
      setModalData(null);
    }
  }

  return (
    <div className="app">
      <div className="depth-layer depth-layer-1" />
      <div className="depth-layer depth-layer-2" />

      <main className="top-ui">
        <span className="eyebrow">Globodle orbital</span>
        <h1>{currentQuestion?.question || "Carregando desafio..."}</h1>
        <div className="stats">
          <span>
            Pontos <strong>{score}</strong>
          </span>
          <span>
            Vidas <strong>{lives}</strong>
          </span>
        </div>
        <button
          className="skip-button"
          type="button"
          onClick={handleSkipQuestion}
          disabled={!canSkip}
        >
          Pular pergunta <strong>{skipsLeft}</strong>
        </button>
        <DifficultySelector
          difficulty={difficulty}
          setDifficulty={setDifficulty}
        />
      </main>

      <Globe onCountrySelect={handleCountrySelect} />

      <div className={`selection-sheet ${selectedCountry ? "is-open" : ""}`}>
        <span className="modal-kicker">País selecionado</span>
        <strong>{selectedCountry || "Nenhum país"}</strong>
        <div className="selection-actions">
          <button type="button" className="ghost-button" onClick={cancelCountrySelect}>
            Trocar
          </button>
          <button type="button" onClick={confirmCountrySelect}>
            Confirmar
          </button>
        </div>
      </div>

      {modalData && (
        <ModalConfirm
          selected={modalData.selected}
          isCorrect={modalData.isCorrect}
          correctAnswer={modalData.correctAnswer}
          onNext={handleNext}
        />
      )}

      {lives <= 0 && <Ranking score={score} />}
    </div>
  );
}
