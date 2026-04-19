import api from "./axios";

export const listSeries = (page = 1) =>
  api.get(`/api/competitions/series/?page=${page}`);

export const getSeries = (id) => api.get(`/api/competitions/series/${id}/`);

export const createSeries = (payload) =>
  api.post("/api/competitions/series/", payload);

export const updateSeries = (id, payload) =>
  api.put(`/api/competitions/series/${id}/`, payload);

export const deleteSeries = (id) =>
  api.delete(`/api/competitions/series/${id}/`);

export const updateSeriesTeams = (seriesId, teamIds) =>
  api.post(`/api/competitions/series/${seriesId}/teams/`, {
    team_ids: teamIds,
  });

export const updateSeriesSquad = (competitionTeamId, playerIds) =>
  api.post(`/api/competitions/competition-teams/${competitionTeamId}/squad/`, {
    player_ids: playerIds,
  });