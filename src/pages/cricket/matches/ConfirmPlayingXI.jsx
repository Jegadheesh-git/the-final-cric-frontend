    import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMatchDetails } from "../../../api/matches.api";


export default function ConfirmPlayingXI({ matchId }) {
  const navigate = useNavigate();
  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMatchDetails(matchId).then((res) => {
      setMatch(res.data);
      setLoading(false);
    });
  }, [matchId]);

  if (loading) return null;
  return (
    <div className="p-6">
      <h2 className="mb-4">Confirm Playing XI</h2>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <h3>{match.team1.name}</h3>
          <ul>
            {match.playing_xi.team1.map((p) => (
              <li key={p.id}>
                {p.first_name} {p.last_name}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3>{match.team2.name}</h3>
          <ul>
            {match.playing_xi.team2.map((p) => (
              <li key={p.id}>
                {p.first_name} {p.last_name}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <button
        className="mt-4"
        onClick={() => navigate(`/cricket/matches/${matchId}/start`)}
      >
        Start Match
      </button>
    </div>
  );
}