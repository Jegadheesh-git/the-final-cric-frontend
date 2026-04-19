export const seriesSchema = {
  steps: [
    {
      title: "Series Details",
      fields: [
        {
          name: "ci_id",
          type: "text",
          displayName: "CI ID",
        },
        {
          name: "name",
          type: "text",
          displayName: "Series Name",
        },
        {
          name: "series_type",
          type: "select",
          displayName: "Series Type",
          optionsKey: "SERIES_TYPES",
        },
        {
          name: "start_date",
          type: "text",
          inputType: "date",
          displayName: "Start Date",
        },
        {
          name: "end_date",
          type: "text",
          inputType: "date",
          displayName: "End Date",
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
