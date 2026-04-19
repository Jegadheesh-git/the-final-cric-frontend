import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../../api/axios";

export default function PlayingXI() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [teams, setTeams] = useState([]);
  const [teamId, setTeamId] = useState("");
  const [competitionId, setCompetitionId] = useState("");

  const [availablePlayers, setAvailablePlayers] = useState([]);
  const [selectedPlayers, setSelectedPlayers] = useState([]);
  const [meta, setMeta] = useState({});
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  /* =========================
     Load match
  ========================= */
  useEffect(() => {
    api
      .get(`/api/matches/matches/${id}/detail/`)
      .then((res) => {
        const data = res.data;
        setTeams([
          { id: data.team1_id, name: data.team1_name },
          { id: data.team2_id, name: data.team2_name },
        ]);
        setCompetitionId(data.competition || "");
      })
      .finally(() => setLoading(false));
  }, [id]);

  /* =========================
     Load squad / players
  ========================= */
  useEffect(() => {
    if (!teamId) return;

    const req = competitionId
      ? api.get(
          `/api/competitions/competition/${competitionId}/team/${teamId}/squad/`,
        )
      : api.get(`/api/coredata/my-players/`);

    req.then((res) => {
      setAvailablePlayers(res.data.players || res.data || []);
      setSelectedPlayers([]);
      setMeta({});
    });
  }, [teamId, competitionId]);

  /* =========================
     Add / Remove Player
  ========================= */
  const addPlayer = (player) => {
    if (selectedPlayers.some((p) => p.id === player.id)) return;

    setSelectedPlayers((prev) => [...prev, player]);
    setMeta((prev) => ({
      ...prev,
      [player.id]: {
        is_captain: false,
        is_wicket_keeper: false,
      },
    }));
  };

  const removePlayer = (playerId) => {
    setSelectedPlayers((prev) => prev.filter((p) => p.id !== playerId));
    setMeta((prev) => {
      const next = { ...prev };
      delete next[playerId];
      return next;
    });
  };

  /* =========================
     Meta updates
  ========================= */
  const toggleCaptain = (playerId) => {
    setMeta((prev) => {
      const next = {};
      Object.keys(prev).forEach((id) => {
        next[id] = {
          ...prev[id],
          is_captain: id === playerId,
        };
      });
      return next;
    });
  };

  const toggleWK = (playerId) => {
    setMeta((prev) => ({
      ...prev,
      [playerId]: {
        ...prev[playerId],
        is_wicket_keeper: !prev[playerId].is_wicket_keeper,
      },
    }));
  };

  /* =========================
     Validation
  ========================= */
  const captainCount = Object.values(meta).filter((m) => m?.is_captain).length;
  const wkCount = Object.values(meta).filter((m) => m?.is_wicket_keeper).length;
  const canSave = selectedPlayers.length >= 11 && captainCount === 1;

  /* =========================
     Save XI
  ========================= */
  const saveXI = async () => {
    if (!canSave) return;

    setSaving(true);
    try {
      await api.put(`/api/matches/matches/${id}/playing-xi/`, {
        team_id: teamId,
        players: selectedPlayers.map((p, idx) => ({
          player_id: p.id,
          batting_position: idx + 1,
          is_captain: !!meta[p.id]?.is_captain,
          is_wicket_keeper: !!meta[p.id]?.is_wicket_keeper,
        })),
      });
      alert("Playing XI saved successfully");
    } catch (err) {
      alert(err?.response?.data?.detail || "Failed to save XI");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-main flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-button-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-text-secondary">Loading match details...</p>
        </div>
      </div>
    );
  }

  const filteredAvailable = availablePlayers.filter((p) =>
    `${p.first_name || ""} ${p.last_name || ""}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-bg-main">
      {/* Header */}
      <div className="bg-bg-primary border-b border-bg-secondary shadow-lg sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate(-1)}
                className="p-2 rounded-lg bg-bg-secondary hover:bg-bg-main transition-colors"
              >
                <svg
                  className="w-5 h-5 text-text-secondary"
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
              </button>
              <div>
                <h1 className="text-2xl font-bold text-text-primary">
                  Match Squad Selection
                </h1>
                <p className="text-sm text-text-secondary">
                  Select at least 11 players with 1 captain. You can add extra players for substitutes or impact-player usage.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {selectedPlayers.length >= 11 && captainCount !== 1 && (
                <div className="flex items-center gap-2 px-3 py-2 bg-amber-500/10 border border-amber-500/30 rounded-lg">
                  <svg
                    className="w-4 h-4 text-amber-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                    />
                  </svg>
                  <span className="text-sm text-amber-400">
                    Select 1 captain
                  </span>
                </div>
              )}
              {selectedPlayers.length < 11 && (
                <div className="flex items-center gap-2 px-3 py-2 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                  <svg
                    className="w-4 h-4 text-blue-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 16h-1v-4h-1m1-4h.01M12 18a6 6 0 100-12 6 6 0 000 12z"
                    />
                  </svg>
                  <span className="text-sm text-blue-400">
                    Select at least 11 players
                  </span>
                </div>
              )}

              <button
                onClick={saveXI}
                disabled={!canSave || saving}
                className="px-6 py-2 rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                style={{
                  backgroundColor: canSave ? "#6B1991" : undefined,
                  color: canSave ? "#FFFFFF" : undefined,
                }}
              >
                {saving ? (
                  <>
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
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
                    Saving...
                  </>
                ) : (
                  <>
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
                    Save Match Squad
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-6">
        {/* Team Selector */}
        <div className="bg-bg-primary rounded-xl p-6 mb-6 border border-bg-secondary shadow-lg">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-lg flex items-center justify-center flex-shrink-0 border border-blue-500/30">
              <svg
                className="w-6 h-6 text-blue-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
            </div>
            <div className="flex-1">
              <label className="block text-sm text-text-secondary mb-2">
                Select Team <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <select
                  value={teamId}
                  onChange={(e) => setTeamId(e.target.value)}
                  className="w-full p-3 px-4 pr-10 rounded-lg bg-bg-main text-text-primary border border-bg-secondary focus:border-button-primary outline-none transition-colors appearance-none cursor-pointer"
                >
                  <option value="">-- Choose a team --</option>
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
              <p className="text-xs text-text-secondary mt-2">
                Select a team to view available players
              </p>
            </div>
          </div>
        </div>

        {/* Stats Bar */}
        {teamId && (
          <div className="grid md:grid-cols-4 gap-4 mb-6">
            <div className="bg-bg-primary rounded-lg p-4 border border-bg-secondary">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-text-secondary mb-1">Available</p>
                  <p className="text-2xl font-bold text-text-primary">
                    {availablePlayers.length}
                  </p>
                </div>
                <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-blue-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-bg-primary rounded-lg p-4 border border-bg-secondary">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-text-secondary mb-1">Selected</p>
                  <p className="text-2xl font-bold text-text-primary">
                    {selectedPlayers.length}
                  </p>
                </div>
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    selectedPlayers.length >= 11
                      ? "bg-emerald-500/20"
                      : "bg-purple-500/20"
                  }`}
                >
                  <svg
                    className={`w-5 h-5 ${selectedPlayers.length >= 11 ? "text-emerald-400" : "text-purple-400"}`}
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
                </div>
              </div>
            </div>

            <div className="bg-bg-primary rounded-lg p-4 border border-bg-secondary">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-text-secondary mb-1">Captain</p>
                  <p className="text-2xl font-bold text-text-primary">
                    {captainCount}/1
                  </p>
                </div>
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    captainCount === 1 ? "bg-emerald-500/20" : "bg-amber-500/20"
                  }`}
                >
                  <svg
                    className={`w-5 h-5 ${captainCount === 1 ? "text-emerald-400" : "text-amber-400"}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-bg-primary rounded-lg p-4 border border-bg-secondary">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-text-secondary mb-1">
                    Wicket Keeper
                  </p>
                  <p className="text-2xl font-bold text-text-primary">
                    {wkCount}
                  </p>
                </div>
                <div className="w-10 h-10 bg-teal-500/20 rounded-lg flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-teal-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Selection Grid */}
        {teamId && (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Available Players */}
            <div className="bg-bg-primary rounded-xl border border-bg-secondary shadow-lg overflow-hidden">
              <div className="bg-bg-secondary px-6 py-4 border-b border-bg-main">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-text-primary flex items-center gap-2">
                    <svg
                      className="w-5 h-5 text-blue-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 6h16M4 10h16M4 14h16M4 18h16"
                      />
                    </svg>
                    Available
                  </h3>
                  <span className="px-3 py-1 bg-bg-main rounded-full text-sm text-text-secondary">
                    {filteredAvailable.length}
                  </span>
                </div>

                <div className="relative">
                  <svg
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-text-secondary"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                  <input
                    placeholder="Search players..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 rounded-lg bg-bg-main text-text-primary border border-bg-main focus:border-button-primary outline-none transition-colors placeholder:text-text-secondary"
                  />
                </div>
              </div>

              <div className="p-4 max-h-[600px] overflow-y-auto">
                {filteredAvailable.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-text-secondary text-sm">
                      No players found
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {filteredAvailable.map((p) => {
                      const isSelected = selectedPlayers.some(
                        (sp) => sp.id === p.id,
                      );

                      return (
                        <div
                          key={p.id}
                          onClick={() => !isSelected && addPlayer(p)}
                          className={`p-3 rounded-lg border transition-all ${
                            isSelected
                              ? "bg-emerald-500/10 border-emerald-500/30 opacity-50 cursor-not-allowed"
                              : "bg-bg-secondary border-bg-main hover:border-button-primary/50 hover:bg-bg-main cursor-pointer"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                                isSelected
                                  ? "bg-emerald-500/20 text-emerald-400"
                                  : "bg-gradient-to-br from-blue-500/20 to-purple-500/20 text-blue-400"
                              }`}
                            >
                              {isSelected ? "✓" : p.first_name?.[0]}
                            </div>
                            <span className="text-text-primary">
                              {p.first_name} {p.last_name}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Selected Match Squad */}
            <div className="lg:col-span-2 bg-bg-primary rounded-xl border border-bg-secondary shadow-lg overflow-hidden">
              <div className="bg-gradient-to-r from-purple-500/10 to-blue-500/10 px-6 py-4 border-b border-purple-500/20">
                <h3 className="text-lg font-semibold text-text-primary flex items-center gap-2">
                  <svg
                    className="w-5 h-5 text-purple-400"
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
                  Match Squad ({selectedPlayers.length} selected)
                </h3>
              </div>

              <div className="p-4 max-h-[600px] overflow-y-auto">
                {selectedPlayers.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                      <svg
                        className="w-8 h-8 text-text-secondary"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                        />
                      </svg>
                    </div>
                    <p className="text-text-secondary text-sm">
                      No players selected
                    </p>
                    <p className="text-text-secondary text-xs mt-1">
                      Select at least 11 players from the available list. You can select more than 11 if needed.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {selectedPlayers.map((p, idx) => (
                      <div
                        key={p.id}
                        className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-purple-500/20 rounded-full flex items-center justify-center text-sm font-bold text-purple-400">
                              {idx + 1}
                            </div>
                            <div>
                              <p className="text-text-primary font-medium">
                                {p.first_name} {p.last_name}
                              </p>
                              <div className="flex items-center gap-2 mt-1">
                                {meta[p.id]?.is_captain && (
                                  <span className="px-2 py-0.5 bg-amber-500/20 text-amber-400 text-xs rounded border border-amber-500/30">
                                    Captain
                                  </span>
                                )}
                                {meta[p.id]?.is_wicket_keeper && (
                                  <span className="px-2 py-0.5 bg-teal-500/20 text-teal-400 text-xs rounded border border-teal-500/30">
                                    WK
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={meta[p.id]?.is_captain || false}
                                onChange={() => toggleCaptain(p.id)}
                                className="w-4 h-4 accent-amber-500 cursor-pointer"
                              />
                              <span className="text-sm text-text-secondary">
                                C
                              </span>
                            </label>

                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={meta[p.id]?.is_wicket_keeper || false}
                                onChange={() => toggleWK(p.id)}
                                className="w-4 h-4 accent-teal-500 cursor-pointer"
                              />
                              <span className="text-sm text-text-secondary">
                                WK
                              </span>
                            </label>

                            <button
                              onClick={() => removePlayer(p.id)}
                              className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
                            >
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
                                  d="M6 18L18 6M6 6l12 12"
                                />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* No Team Selected State */}
        {!teamId && (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-bg-primary rounded-full flex items-center justify-center mx-auto mb-4 border border-bg-secondary">
              <svg
                className="w-10 h-10 text-text-secondary"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-text-primary mb-2">
              Select a Team
            </h3>
            <p className="text-text-secondary">
              Choose a team from the dropdown above to select the match squad
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
