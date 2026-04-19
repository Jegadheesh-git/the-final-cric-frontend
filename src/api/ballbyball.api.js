/**
 * API LAYER: Ball-by-Ball
 *
 * RESPONSIBILITY:
 * - Wrap backend HTTP endpoints
 * - No logic, no state mutation
 *
 * MUST NEVER:
 * - Transform responses
 * - Store state
 * - Contain cricket logic
 */

import api from "./axios";

export function verifyMatchReady(matchId) {
  return api.post(
    "/api/ballbyball/verify-match-is-ready-for-ball-by-ball-scoring/",
    {
      match_id: matchId,
    },
  );
}

export function initialiseSession(matchId) {
  return api.post("/api/ballbyball/initialise-ball-by-ball-session/", {
    match_id: matchId,
  });
}

export function loadSession(matchId) {
  return api.get("/api/ballbyball/initialise-ball-by-ball-session/", {
    params: { match_id: matchId },
  });
}

/* ===========================
   BALL ACTIONS
=========================== */

export function saveBall(matchId, ballPayload) {
  return api.post(
    "/api/ballbyball/record-single-ball-delivery/",
    {
      match_id: matchId,
      ...ballPayload,
    }
  );
}

export function undoBall(matchId) {
  return api.post(
    "/api/ballbyball/undo-most-recent-ball-delivery/",
    { match_id: matchId }
  );
}

export function endActiveInnings(matchId) {
  return api.post("/api/ballbyball/end-active-innings/", { match_id: matchId });
}

export function startNextInnings(matchId, payload = {}) {
  return api.post("/api/ballbyball/start-next-innings/", {
    match_id: matchId,
    ...payload,
  });
}

export function applyDls(matchId, inningsId, revisedTargetRuns, revisedMaxOvers) {
  return api.post("/api/ballbyball/apply-dls/", {
    match_id: matchId,
    innings_id: inningsId,
    revised_target_runs: revisedTargetRuns,
    revised_max_overs: revisedMaxOvers,
  });
}

export function applyPenalty(matchId, inningsId, runs, awardedTo, reason, reasonOther) {
  return api.post("/api/ballbyball/apply-penalty/", {
    match_id: matchId,
    innings_id: inningsId,
    runs,
    awarded_to: awardedTo,
    reason,
    reason_other: reasonOther,
  });
}

export function endMatch(matchId) {
  return api.post("/api/ballbyball/end-match/", { match_id: matchId });
}

export function loadBallEntries(matchId) {
  return api.get("/api/ballbyball/match-ball-entries/", {
    params: { match_id: matchId },
  });
}
