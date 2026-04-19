import { ENDPOINTS } from "../config/endpoints";

export const tournamentSchema = {
  steps: [
    {
      title: "Tournament Details",
      fields: [
        {
          name: "ci_id",
          type: "text",
          displayName: "CI ID",
        },
        {
          name: "name",
          type: "text",
          displayName: "Tournament Name",
        },
        {
          name: "short_name",
          type: "text",
          displayName: "Short Name",
        },
        {
          name: "tournament_type",
          type: "select",
          displayName: "Tournament Type",
          optionsKey: "TOURNAMENT_TYPES",
        },
        {
          name: "nationality",
          type: "select",
          displayName: "Nationality",
          fetch: ENDPOINTS.coredata.nationalities,
        },
        {
          name: "established_year",
          type: "text",
          inputType: "number",
          displayName: "Established Year",
        },
        {
          name: "end_year",
          type: "text",
          inputType: "number",
          displayName: "End Year",
        },
      ],
    },
  ],
};
