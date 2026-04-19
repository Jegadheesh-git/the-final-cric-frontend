import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useScoringStore } from "../../../store/scoring.store";
import {
  BallInputProvider,
  useBallInput,
} from "../../../context/BallInputContext";

import RunSelector from "../../../components/scoring/RunSelector";
import ExtraSelector from "../../../components/scoring/ExtraSelector";
import ScoreCardMini from "../../../components/scoring/ScoreCardMini";
import WicketModal from "../../../components/scoring/WicketModal";

function ScoringCore() {
  const { matchId } = useParams();
  const store = useScoringStore();
  const ball = useBallInput();

  const [showWicketModal, setShowWicketModal] = useState(false);

  useEffect(() => {
    store.initSession(matchId);
  }, [matchId]);

  if (!store.currentState) {
    return <div className="p-6">Initializing innings…</div>;
  }

  const submit = async () => {
    const payload = {
      innings: store.innings.id,

      ball_number: store.currentState.ball_in_over + 1,
      over_number: store.currentState.over,
      ball_in_over: store.currentState.ball_in_over + 1,

      striker: store.currentState.striker,
      non_striker: store.currentState.non_striker,
      bowler: store.currentState.bowler,

      runs: ball.runs,
      wicket: ball.wicket,
      trajectory: ball.spatial,
      video: null,
    };

    const response = await store.submitBall(payload);
    ball.resetBall();

    if (response.actions_required?.new_batter) {
      setShowWicketModal(true);
    }
  };

  return (
    <div className="grid grid-cols-3 gap-6 p-6">
      {/* SECTION 1 */}
      <div>
        <ScoreCardMini />
        <RunSelector />
        <ExtraSelector />
        <button
          disabled={store.loading}
          onClick={submit}
          className="mt-4 btn-primary"
        >
          Save Ball
        </button>
      </div>

      {/* SECTION 2 */}
      <div>Spatial (optional)</div>

      {/* SECTION 3 */}
      <div>Analytics (read-only)</div>

      {showWicketModal && (
        <WicketModal onClose={() => setShowWicketModal(false)} />
      )}
    </div>
  );
}

export default function BallByBall() {
  return (
    <BallInputProvider>
      <ScoringCore />
    </BallInputProvider>
  );
}
