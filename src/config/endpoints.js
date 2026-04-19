import { API_BASE_URL } from "./api.base";

export const ENDPOINTS = {
  competitions: {
    myCompetitions: `${API_BASE_URL}/competitions/my-competitions`,
    myTournaments: `${API_BASE_URL}/competitions/my-tournaments`,
  },
  matches: {
    matchTypes: `${API_BASE_URL}/matches/matchtypes`,
  },
  coredata: {
    teams: `${API_BASE_URL}/coredata/my-teams`,
    stadiums: `${API_BASE_URL}/coredata/my-stadiums`,
    umpires: `${API_BASE_URL}/coredata/my-umpires`,
    nationalities: `${API_BASE_URL}/coredata/nationalities`,
  },
};
