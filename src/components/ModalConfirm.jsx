export default function ModalConfirm({
  selected,
  isCorrect,
  correctAnswer,
  onNext
}) {
  return (
    <div className="modalOverlay">
      <div className={`modal ${isCorrect ? "is-correct" : "is-wrong"}`}>
        <span className="modal-kicker">{isCorrect ? "Órbita alinhada" : "Rota recalculada"}</span>
        <h2>{isCorrect ? "Correto!" : "Errado!"}</h2>

        <p>
          Você escolheu: <strong>{selected}</strong>
        </p>

        {!isCorrect && (
          <p>
            Resposta certa: <strong>{correctAnswer}</strong>
          </p>
        )}

        <button onClick={onNext} type="button">
          Próxima
        </button>
      </div>
    </div>
  );
}
