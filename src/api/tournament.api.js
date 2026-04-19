import api from "./axios";

export const listTournaments = (page = 1) =>
  api.get(`/api/competitions/tournaments/?page=${page}`);

export const getTournament = (id) =>
  api.get(`/api/competitions/tournaments/${id}/`);

export const createTournament = (payload) =>
  api.post("/api/competitions/tournaments/", payload);

export const updateTournament = (id, payload) =>
  api.put(`/api/competitions/tournaments/${id}/`, payload);

export const deleteTournament = (id) =>
  api.delete(`/api/competitions/tournaments/${id}/`);