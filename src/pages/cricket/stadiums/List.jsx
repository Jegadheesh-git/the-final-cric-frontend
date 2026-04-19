import ListTemplate from "../_templates/ListTemplate";
import { listStadiums, deleteStadium } from "../../../api/coredata.api";

export default function StadiumList() {
  return (
    <ListTemplate
      title="Stadiums"
      fetchFn={listStadiums}
      deleteFn={deleteStadium}
      getAddPath={() => "/cricket/stadiums/add"}
      getEditPath={(id) => `/cricket/stadiums/${id}/edit`}
      columns={[
        { key: "name", label: "Name" },
        { key: "city", label: "City" },
      ]}
    />
  );
}
