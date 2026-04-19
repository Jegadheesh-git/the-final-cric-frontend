import { ENDPOINTS } from "../config/endpoints";

export const stadiumSchema = {
  steps: [
    {
      title: "Stadium Details",
      fields: [
        {
          name: "ci_id",
          type: "text",
          displayName: "CI ID",
        },
        {
          name: "name",
          type: "text",
          displayName: "Stadium Name",
        },
        {
          name: "specific_area",
          type: "text",
          displayName: "Specific Area",
        },
        {
          name: "city",
          type: "text",
          displayName: "City",
        },
        {
          name: "nationality",
          type: "select",
          displayName: "Country",
          fetch: ENDPOINTS.coredata.nationalities,
        },
        {
          name: "established_year",
          type: "text",
          inputType: "number",
          displayName: "Established Year",
        },
        {
          name: "floodlights",
          type: "text",
          inputType: "number",
          displayName: "Floodlights Count",
        },
        {
          name: "time_zone",
          type: "select",
          displayName: "Time Zone",
          optionsKey: "TIME_ZONES",
        },
        {
          name: "home_teams",
          type: "multiselect",
          displayName: "Home Teams",
          fetch: ENDPOINTS.coredata.teams,
        },
      ],
    },
  ],
};
