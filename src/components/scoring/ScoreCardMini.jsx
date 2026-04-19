import { useScoringStore } from "../../store/scoring.store";

export default function ScoreCardMini() {
  const { aggregates } = useScoringStore();
  return (
    <div className="mb-4">
      {aggregates.team_score}/{aggregates.wickets} ({aggregates.overs})
    </div>
  );
}
