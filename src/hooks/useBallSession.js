/**
 * HOOK: useBallSession
 *
 * RESPONSIBILITY:
 * - Orchestrate session-level API flows
 *
 * MUST NEVER:
 * - Render UI
 * - Store state directly
 */

import { loadSession, initialiseSession } from "../api/ballbyball.api";
import { useScoringStore } from "../store/scoring.store";

export async function loadBallSession(matchId) {
  console.log("Loading session for:", matchId);

  let res;
  try {
    res = await loadSession(matchId);
  } catch (err) {
    const status = err?.response?.status;
    if (status === 409) {
      // No active innings, try to initialize a new session
      await initialiseSession(matchId);
      res = await loadSession(matchId);
    } else {
      throw err;
    }
  }
  console.log("SESSION RESPONSE:", res.data);

  useScoringStore.setState({
    aggregate: res.data.aggregate,
    battingStats: res.data.batting_stats,
    bowlingStats: res.data.bowling_stats,
    actions: res.data.actions,
    events: res.data.events,
    matchEnded: Boolean(res.data.match_ended),
    matchTitle: res.data.match_title || "",
    battingTeamName: res.data.batting_team_name || "",
    bowlingTeamName: res.data.bowling_team_name || "",
    battingTeamId: res.data.batting_team_id ?? null,
    bowlingTeamId: res.data.bowling_team_id ?? null,
    inningsId: res.data.innings_id ?? null,
    currentInningsNumber: res.data.current_innings_number ?? null,
    players: res.data.players,
    umpires: res.data.umpires || []
  });
  return res.data;
}
