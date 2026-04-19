/**
 * PAGE: Confirm Match
 *
 * RESPONSIBILITY:
 * - Show verification result
 * - Allow proceed or go back
 *
 * MUST NEVER:
 * - Initialise Zustand
 * - Save balls
 */

import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { verifyMatchReady, initialiseSession } from "../../api/ballbyball.api";

export default function ConfirmMatch() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setError(null);
    verifyMatchReady(id)
      .then((r) => {
        setData(r.data);
      })
      .catch((err) => {
        setError(
          err?.response?.data?.detail ||
            err?.response?.data?.message ||
            "Unable to verify match."
        );
      })
      .finally(() => setLoading(false));
  }, [id]);

  const team1Players = useMemo(() => {
    if (!data?.team1_players) return [];
    return data.team1_players.map((p) => ({
      id: p.player_id,
      name: `${p.player__first_name || ""} ${p.player__last_name || ""}`.trim(),
    }));
  }, [data]);

  const team2Players = useMemo(() => {
    if (!data?.team2_players) return [];
    return data.team2_players.map((p) => ({
      id: p.player_id,
      name: `${p.player__first_name || ""} ${p.player__last_name || ""}`.trim(),
    }));
  }, [data]);

  const xiMap = data?.playing_xi || {};

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-main flex items-center justify-center">
        <div className="bg-bg-primary rounded-2xl p-6 border border-bg-secondary">
          <p className="text-text-secondary">Checking match…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-bg-main flex items-center justify-center p-4">
        <div className="bg-bg-primary rounded-2xl p-6 border border-red-500/30 max-w-lg w-full text-center">
          <h2 className="text-xl font-semibold text-text-primary mb-2">
            Unable to Proceed
          </h2>
          <p className="text-text-secondary mb-4">{error}</p>
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 bg-bg-secondary text-text-primary rounded-lg"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!data?.allowed) {
    return (
      <div className="min-h-screen bg-bg-main flex items-center justify-center p-4">
        <div className="bg-bg-primary rounded-2xl p-6 border border-red-500/30 max-w-lg w-full text-center">
          <h2 className="text-xl font-semibold text-text-primary mb-2">
            Match Not Ready
          </h2>
          <p className="text-text-secondary mb-4">
            {data?.reason || "This match is not ready for scoring."}
          </p>
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 bg-bg-secondary text-text-primary rounded-lg"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-main p-6">
      <div className="max-w-5xl mx-auto bg-bg-primary rounded-2xl p-6 border border-bg-secondary">
        <div className="mb-4">
          <h1 className="text-2xl font-semibold text-text-primary">
            Confirm Match
          </h1>
          <p className="text-text-secondary">
            {data.match_title || "Match"} • {data.match_date || ""}
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-bg-main rounded-xl p-4 border border-bg-secondary">
            <h2 className="text-lg font-semibold text-text-primary mb-2">
              {data.team1_name || "Team 1"} Playing XI
            </h2>
            <ol className="list-decimal list-inside text-text-secondary space-y-1">
              {xiMap?.[data.team1]?.map((p) => {
                const name =
                  team1Players.find((t) => t.id === p.player_id)?.name ||
                  p.player_id;
                return (
                  <li key={p.player_id} className="text-sm">
                    {name}
                    {p.is_captain ? " (C)" : ""}
                    {p.is_wicket_keeper ? " (WK)" : ""}
                  </li>
                );
              })}
            </ol>
          </div>
          <div className="bg-bg-main rounded-xl p-4 border border-bg-secondary">
            <h2 className="text-lg font-semibold text-text-primary mb-2">
              {data.team2_name || "Team 2"} Playing XI
            </h2>
            <ol className="list-decimal list-inside text-text-secondary space-y-1">
              {xiMap?.[data.team2]?.map((p) => {
                const name =
                  team2Players.find((t) => t.id === p.player_id)?.name ||
                  p.player_id;
                return (
                  <li key={p.player_id} className="text-sm">
                    {name}
                    {p.is_captain ? " (C)" : ""}
                    {p.is_wicket_keeper ? " (WK)" : ""}
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        <div className="mt-6 flex gap-3">
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 bg-bg-secondary text-text-primary rounded-lg"
          >
            Go Back
          </button>
          <button
            onClick={async () => {
              await initialiseSession(id);
              navigate(`/ball/scoring/${id}`);
            }}
            className="px-4 py-2 bg-button-primary text-text-primary rounded-lg"
          >
            Proceed
          </button>
        </div>
      </div>
    </div>
  );
}
