import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../../api/axios";
import Modal from "../../../components/common/Modal";

export default function Toss() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [match, setMatch] = useState(null);
  const [teams, setTeams] = useState([]);

  const [wonBy, setWonBy] = useState("");
  const [decision, setDecision] = useState("");

  const [saving, setSaving] = useState(false);
  const [showReadyModal, setShowReadyModal] = useState(false);
  const [updatingState, setUpdatingState] = useState(false);

  /* =========================
     Fetch match details
  ========================= */
  useEffect(() => {
    api
      .get(`/api/matches/matches/${id}/detail/`)
      .then((res) => {
        const data = res.data;
        setMatch(data);
        console.log(data);
        setTeams([
          { id: data.team1_id, name: data.team1_name },
          { id: data.team2_id, name: data.team2_name },
        ]);

        if (data.state !== "READY") {
          setShowReadyModal(true);
        }
      })
      .catch((err) => {
        alert("Failed to load match");
        console.log("toss failure: ", err);
        navigate("/cricket/matches");
      });
  }, [id, navigate]);

  /* =========================
     Save Toss
  ========================= */
  const saveToss = async () => {
    if (!wonBy || !decision) return;

    setSaving(true);
    try {
      console.log("curr toss: ", wonBy, decision);
      await api.post(`/api/matches/matches/${id}/toss/`, {
        won_by: wonBy,
        decision,
      });

      navigate(`/cricket/matches/${id}/playing-xi`);
    } catch (err) {
      alert(
        err?.response?.data?.detail ||
          err?.response?.data ||
          "Failed to save toss",
      );
    } finally {
      setSaving(false);
    }
  };

  if (!match) {
    return (
      <div className="min-h-screen bg-bg-main flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-button-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-text-secondary">Loading match details...</p>
        </div>
      </div>
    );
  }

  const isFormValid = wonBy && decision;
  const canSave = isFormValid && match.state === "READY" && !saving;

  return (
    <div className="min-h-screen bg-bg-main py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate("/cricket/matches")}
            className="flex items-center gap-2 text-text-secondary hover:text-text-primary transition-colors mb-4"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            Back to Matches
          </button>
          <h1 className="text-3xl font-bold text-text-primary mb-2">
            Match Toss
          </h1>
          <p className="text-text-secondary">
            Record the toss result for this match
          </p>
        </div>

        {/* Match Info Card */}
        <div className="bg-bg-primary rounded-xl p-6 mb-6 border border-bg-secondary shadow-lg">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-500/20 to-teal-500/20 rounded-lg flex items-center justify-center border border-emerald-500/30">
              <svg
                className="w-6 h-6 text-emerald-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
                />
              </svg>
            </div>
            <div>
              <p className="text-text-secondary text-sm">Match Status</p>
              <p className="text-text-primary text-lg font-semibold">
                {match.state}
              </p>
            </div>
          </div>
          <div className="flex items-center justify-center gap-4 text-center">
            <div className="flex-1 p-4 bg-bg-secondary rounded-lg border border-bg-main">
              <p className="text-text-secondary text-sm mb-1">Team 1</p>
              <p className="text-text-primary text-lg font-semibold">
                {teams[0]?.name}
              </p>
            </div>
            <div className="text-text-secondary text-2xl">vs</div>
            <div className="flex-1 p-4 bg-bg-secondary rounded-lg border border-bg-main">
              <p className="text-text-secondary text-sm mb-1">Team 2</p>
              <p className="text-text-primary text-lg font-semibold">
                {teams[1]?.name}
              </p>
            </div>
          </div>
        </div>

        {/* Toss Selection Card */}
        <div className="bg-bg-primary rounded-xl overflow-hidden border border-bg-secondary shadow-lg">
          <div className="bg-gradient-to-r from-purple-500/10 to-blue-500/10 px-6 py-4 border-b border-purple-500/20">
            <h2 className="text-xl font-semibold text-text-primary flex items-center gap-2">
              <svg
                className="w-6 h-6 text-purple-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              Toss Details
            </h2>
          </div>

          <div className="p-8">
            <div className="grid md:grid-cols-2 gap-8">
              {/* Toss Winner */}
              <div>
                <label className="block text-text-secondary text-sm font-medium mb-3">
                  Toss Won By <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <select
                    value={wonBy}
                    onChange={(e) => setWonBy(e.target.value)}
                    className="w-full p-4 pr-10 rounded-lg bg-bg-secondary text-text-primary border-2 border-bg-main focus:border-purple-500/50 outline-none transition-all appearance-none cursor-pointer"
                  >
                    <option value="">-- Select Team --</option>
                    {teams.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                  <svg
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-text-secondary pointer-events-none"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
                {wonBy && (
                  <div className="mt-3 flex items-center gap-2 text-sm text-purple-400">
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    {teams.find((t) => t.id === wonBy)?.name} selected
                  </div>
                )}
              </div>

              {/* Decision */}
              <div>
                <label className="block text-text-secondary text-sm font-medium mb-3">
                  Decision <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <select
                    value={decision}
                    onChange={(e) => setDecision(e.target.value)}
                    className="w-full p-4 pr-10 rounded-lg bg-bg-secondary text-text-primary border-2 border-bg-main focus:border-blue-500/50 outline-none transition-all appearance-none cursor-pointer"
                  >
                    <option value="">-- Select Decision --</option>
                    <option value="BAT">Bat First</option>
                    <option value="BOWL">Bowl First</option>
                  </select>
                  <svg
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-text-secondary pointer-events-none"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
                {decision && (
                  <div className="mt-3 flex items-center gap-2 text-sm text-blue-400">
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    Elected to {decision === "BAT" ? "bat" : "bowl"} first
                  </div>
                )}
              </div>
            </div>

            {/* Summary */}
            {isFormValid && (
              <div className="mt-8 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-lg">
                <div className="flex items-start gap-3">
                  <svg
                    className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <div>
                    <p className="text-emerald-400 font-medium mb-1">
                      Toss Summary
                    </p>
                    <p className="text-text-primary text-sm">
                      <span className="font-semibold">
                        {teams.find((t) => t.id === wonBy)?.name}
                      </span>{" "}
                      won the toss and elected to{" "}
                      <span className="font-semibold">
                        {decision === "BAT" ? "bat" : "bowl"} first
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Save Button */}
          <button
            disabled={!canSave}
            onClick={saveToss}
            className="w-full py-4 text-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            style={{
              backgroundColor: canSave ? "#6B1991" : "#23232F",
              color: canSave ? "#FFFFFF" : "#CFCFD1",
            }}
          >
            {saving ? (
              <>
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Saving Toss...
              </>
            ) : (
              <>
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                Save Toss & Continue
              </>
            )}
          </button>
        </div>
      </div>

      {/* READY Modal */}
      <Modal
        open={showReadyModal}
        title="Confirm Match Readiness"
        onConfirm={async () => {
          setUpdatingState(true);
          try {
            await api.post(`/api/matches/matches/${match.id}/state/`, {
              state: "READY",
            });
            setMatch((prev) => ({ ...prev, state: "READY" }));
            setShowReadyModal(false);
          } catch {
            alert("Failed to update match state");
          } finally {
            setUpdatingState(false);
          }
        }}
        onCancel={() => navigate("/cricket/matches")}
        confirmDisabled={updatingState}
      />
    </div>
  );
}
