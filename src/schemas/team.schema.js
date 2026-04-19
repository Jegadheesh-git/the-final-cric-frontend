import { ENDPOINTS } from "../config/endpoints";

export const teamSchema = {
  steps: [
    {
      title: "Team Details",
      fields: [
        {
          name: "ci_id",
          type: "text",
          displayName: "CI ID",
        },
        {
          name: "name",
          type: "text",
          displayName: "Team Name",
        },
        {
          name: "short_name",
          type: "text",
          displayName: "Short Name",
        },
        {
          name: "team_type",
          type: "select",
          displayName: "Team Type",
          optionsKey: "TEAM_TYPES",
        },
        {
          name: "team_category",
          type: "select",
          displayName: "Team Category",
          optionsKey: "TEAM_CATEGORIES",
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
      ],
    },
  ],
};
