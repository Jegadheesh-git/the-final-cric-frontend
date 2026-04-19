import { ENDPOINTS } from "../config/endpoints";

export const umpireSchema = {
  steps: [
    {
      title: "Umpire Details",
      fields: [
        {
          name: "name",
          type: "text",
          displayName: "Umpire Name",
        },
        {
          name: "last_name",
          type: "text",
          displayName: "Last Name",
        },
        {
          name: "short_name",
          type: "text",
          displayName: "Display Name",
        },
        {
          name: "ci_id",
          type: "text",
          displayName: "CI ID",
        },
        {
          name: "date_of_birth",
          type: "text",
          inputType: "date",
          displayName: "Date of Birth",
        },
        {
          name: "nationality",
          type: "select",
          displayName: "Nationality",
          fetch: ENDPOINTS.coredata.nationalities,
        },
        {
          name: "role",
          type: "select",
          displayName: "Role",
          optionsKey: "ROLES",
        },
      ],
    },
  ],
};
