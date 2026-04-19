import api from "./axios";

export const listMatches = (page = 1) =>
  api.get(`/api/matches/list/?page=${page}`);

export const getMatch = (id) => api.get(`/api/matches/matches/${id}/`);

export const createMatch = (payload) =>
  api.post("/api/matches/matches/", payload);

export const updateMatch = (id, payload) =>
  api.put(`/api/matches/matches/${id}/`, payload);

export const deleteMatch = (id) => api.delete(`/api/matches/matches/${id}/`);

export const updatePlayingXI = (matchId, payload) =>
  api.put(`/api/matches/matches/${matchId}/playing-xi/`, payload);

export const updateToss = (matchId, payload) =>
  api.post(`/api/matches/matches/${matchId}/toss/`, payload);

export const getMatchDetails = (matchId) =>
  api.get(`/api/matches/matches/${matchId}/`);

export const startMatchInnings = (matchId, payload) =>
  api.post(`/api/matches/matches/${matchId}/innings/`, payload);