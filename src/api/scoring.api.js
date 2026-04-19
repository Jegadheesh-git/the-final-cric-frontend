import api from "./axios";

export const initScoringSession = (matchId) =>
  api.post(`/api/scoring/matches/${matchId}/session/`);

export const setupInnings = (inningsId, payload) =>
  api.post(`/api/scoring/innings/${inningsId}/setup/`, payload);

export const submitBall = (payload) =>
  api.post(`/api/scoring/balls/submit/`, payload);

export const endInnings = (inningsId) =>
  api.post(`/api/scoring/innings/${inningsId}/end/`);

export const startNextInnings = (matchId) =>
  api.post(`/api/scoring/matches/${matchId}/next-innings/`);

export const endMatch = (matchId) =>
  api.post(`/api/scoring/matches/${matchId}/end/`);
