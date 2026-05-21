import { useEffect, useMemo } from "react";

function readRanking() {
  try {
    return JSON.parse(localStorage.getItem("ranking")) || [];
  } catch {
    return [];
  }
}

export default function Ranking({ score }) {
  const ranking = useMemo(() => {
    return [...readRanking(), score].sort((a, b) => b - a).slice(0, 5);
  }, [score]);

  useEffect(() => {
    localStorage.setItem("ranking", JSON.stringify(ranking));
  }, [ranking]);

  return (
    <div className="ranking">
      <h3>Ranking</h3>
      {ranking.map((s, i) => (
        <p key={`${s}-${i}`}>
          #{i + 1} - {s} pontos
        </p>
      ))}
    </div>
  );
}
