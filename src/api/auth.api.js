import api from "./axios";

export const login = (username, password) =>
  api.post("/api/accounts/login/", { username, password });

export const signup = (payload) => api.post("/api/accounts/register/", payload);

export const logout = () => api.post("/api/accounts/logout/");

export const me = () => api.get("/api/accounts/me/");
