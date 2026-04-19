import AddTemplate from "../_templates/AddTemplate";
import { seriesSchema } from "../../../schemas/series.schema";
import { createSeries } from "../../../api/series.api";

export default function AddSeries() {
  return (
    <AddTemplate
      title="Add Series"
      schema={seriesSchema}
      createFn={createSeries}
      redirectPath="/cricket/series"
    />
  );
}
