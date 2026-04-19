import { ENDPOINTS } from "../config/endpoints";

export const playerSchema = {
  steps: [
    {
      title: "Personal Information",
      fields: [
        { name: "ci_player_id", type: "text", displayName: "CI Player ID" },
        { name: "jersey_number", type: "text", displayName: "Jersey Number" },
        { name: "first_name", type: "text", displayName: "First Name" },
        { name: "middle_name", type: "text", displayName: "Middle Name" },
        { name: "last_name", type: "text", displayName: "Last Name" },
        { name: "nick_name", type: "text", displayName: "Display Name" },
        {
          name: "nationality",
          type: "select",
          displayName: "Nationality",
          fetch: ENDPOINTS.coredata.nationalities,
        },
        {
          name: "date_of_birth",
          type: "text",
          inputType: "date",
          displayName: "Date of Birth",
        },
        {
          name: "gender",
          type: "select",
          displayName: "Gender",
          optionsKey: "GENDERS",
        },
        // moved bowling_types to Cricket Attributes
      ],
    },
    {
      title: "Physical Attributes",
      fields: [
        {
          name: "height_cm",
          type: "text",
          inputType: "number",
          displayName: "Height (cm)",
        },
        {
          name: "weight_kg",
          type: "text",
          inputType: "number",
          displayName: "Weight (kg)",
        },
      ],
    },
    {
      title: "Cricket Attributes",
      fields: [
        {
          name: "batting_hand",
          type: "select",
          displayName: "Batting Hand",
          optionsKey: "BATTING_HANDS",
        },
        {
          name: "bowling_hand",
          type: "select",
          displayName: "Bowling Hand",
          optionsKey: "BOWLING_HANDS",
        },
        {
          name: "role",
          type: "select",
          displayName: "Role",
          optionsKey: "PLAYER_ROLES",
        },
        {
          name: "bowling_type",
          type: "select",
          displayName: "Bowling Type",
          optionsKey: "BOWLING_TYPES",
        },
        {
          name: "bowling_types",
          type: "multiselect",
          displayName: "Bowling Types",
          optionsKey: "BOWLING_TYPES",
        },
        {
          name: "batting_type",
          type: "select",
          displayName: "Batting Type",
          optionsKey: "BATTING_TYPES",
        },
        {
          name: "batting_style",
          type: "text",
          displayName: "Batting Style",
        },
        {
          name: "bowling_style",
          type: "text",
          displayName: "Bowling Style",
        },
      ],
    },
  ],
};
