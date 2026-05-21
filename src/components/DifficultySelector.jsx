const labels = {
  easy: "Fácil",
  medium: "Médio",
  hard: "Difícil",
  impossible: "Impossível"
};

export default function DifficultySelector({ difficulty, setDifficulty }) {
  return (
    <div className="difficulty" aria-label="Selecionar dificuldade">
      {Object.entries(labels).map(([value, label]) => (
        <button
          key={value}
          className={difficulty === value ? "active" : ""}
          onClick={() => setDifficulty(value)}
          type="button"
        >
          {label}
        </button>
      ))}
    </div>
  );
}
