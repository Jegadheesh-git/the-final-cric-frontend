import EditTemplate from "../_templates/EditTemplate";
import { seriesSchema } from "../../../schemas/series.schema";
import { getSeries, updateSeries } from "../../../api/series.api";

export default function EditSeries() {
  return (
    <EditTemplate
      title="Edit Series"
      schema={seriesSchema}
      fetchFn={getSeries}
      updateFn={updateSeries}
      redirectPath="/cricket/series"
    />
  );
}
