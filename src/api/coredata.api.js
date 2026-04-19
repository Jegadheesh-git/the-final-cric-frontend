import api from "./axios";

// PLAYERS
export const listPlayers = (page) =>
  api.get(`/api/coredata/players/?page=${page}`);
export const getPlayer = (id) => api.get(`/api/coredata/players/${id}/`);
export const createPlayer = (payload) =>
  api.post(`/api/coredata/players/`, payload);
export const updatePlayer = (id, payload) =>
  api.put(`/api/coredata/players/${id}/`, payload);
export const deletePlayer = (id) => api.delete(`/api/coredata/players/${id}/`);

// TEAMS
export const listTeams = (page) => api.get(`/api/coredata/teams/?page=${page}`);
export const getTeam = (id) => api.get(`/api/coredata/teams/${id}/`);
export const createTeam = (payload) =>
  api.post(`/api/coredata/teams/`, payload);
export const updateTeam = (id, payload) =>
  api.put(`/api/coredata/teams/${id}/`, payload);
export const deleteTeam = (id) => api.delete(`/api/coredata/teams/${id}/`);

// STADIUMS
export const listStadiums = (page) =>
  api.get(`/api/coredata/stadiums/?page=${page}`);
export const getStadium = (id) => api.get(`/api/coredata/stadiums/${id}/`);
export const createStadium = (payload) =>
  api.post(`/api/coredata/stadiums/`, payload);
export const updateStadium = (id, payload) =>
  api.put(`/api/coredata/stadiums/${id}/`, payload);
export const deleteStadium = (id) =>
  api.delete(`/api/coredata/stadiums/${id}/`);

// UMPIRES
export const listUmpires = (page) =>
  api.get(`/api/coredata/umpires/?page=${page}`);
export const getUmpire = (id) => api.get(`/api/coredata/umpires/${id}/`);
export const createUmpire = (payload) =>
  api.post(`/api/coredata/umpires/`, payload);
export const updateUmpire = (id, payload) =>
  api.put(`/api/coredata/umpires/${id}/`, payload);
export const deleteUmpire = (id) => api.delete(`/api/coredata/umpires/${id}/`);
