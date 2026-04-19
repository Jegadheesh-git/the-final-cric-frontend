import axios from "axios";
import { API_ORIGIN } from "../config/api.base";

const api = axios.create({
  baseURL: API_ORIGIN,

  withCredentials: true,
  timeout: 15000,
});

export default api;
