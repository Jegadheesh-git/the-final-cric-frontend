import { ENDPOINTS } from "../config/endpoints";

export const matchSchema = {
  steps: [
    {
      title: "Match Setup",
      fields: [
        {
          name: "ci_id",
          type: "text",
          displayName: "CI ID",
        },
        {
          name: "competition",
          type: "select",
          displayName: "Competition",
          fetch: ENDPOINTS.competitions.myCompetitions,
        },
        {
          name: "match_type",
          type: "select",
          displayName: "Match Type",
          fetch: ENDPOINTS.matches.matchTypes,
        },
        {
          name: "team1",
          type: "select",
          displayName: "Team 1",
          fetch: ENDPOINTS.coredata.teams,
        },
        {
          name: "team2",
          type: "select",
          displayName: "Team 2",
          fetch: ENDPOINTS.coredata.teams,
        },
        {
          name: "stadium",
          type: "select",
          displayName: "Stadium",
          fetch: ENDPOINTS.coredata.stadiums,
        },
        {
          name: "drs_count",
          type: "text",
          inputType: "number",
          displayName: "DRS Count",
        },
        {
          name: "floodlights_count",
          type: "text",
          inputType: "number",
          displayName: "Floodlights Count",
        },
      ],
    },
    {
      title: "Schedule",
      fields: [
        {
          name: "match_date",
          type: "text",
          inputType: "date",
          displayName: "Match Date",
        },
        {
          name: "start_time",
          type: "text",
          inputType: "time",
          displayName: "Start Time",
        },
        {
          name: "match_mode",
          type: "select",
          displayName: "Match Mode",
          optionsKey: "MATCH_MODES",
        },
        {
          name: "umpires",
          type: "multiselect",
          displayName: "Umpires",
          fetch: ENDPOINTS.coredata.umpires,
        },
        {
          name: "third_umpire",
          type: "select",
          displayName: "Third Umpire",
          fetch: ENDPOINTS.coredata.umpires,
        },
        {
          name: "match_referee",
          type: "select",
          displayName: "Referee",
          fetch: ENDPOINTS.coredata.umpires,
        },
      ],
    },
  ],
};
