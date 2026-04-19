import ListTemplate from "../_templates/ListTemplate";
import { listSeries, deleteSeries } from "../../../api/series.api";

export default function SeriesList() {
  return (
    <ListTemplate
      title="Series"
      fetchFn={listSeries}
      deleteFn={deleteSeries}
      getAddPath={() => "/cricket/series/add"}
      getEditPath={(id) => `/cricket/series/${id}/edit`}
      columns={[
        { key: "name", label: "Name" },
        { key: "season", label: "Season" },
      ]}
    />
  );
}
