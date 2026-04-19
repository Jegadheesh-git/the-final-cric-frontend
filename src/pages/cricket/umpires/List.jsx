import ListTemplate from "../_templates/ListTemplate";
import { listUmpires, deleteUmpire } from "../../../api/coredata.api";

export default function UmpireList() {
  return (
    <ListTemplate
      title="Umpires"
      fetchFn={listUmpires}
      deleteFn={deleteUmpire}
      getAddPath={() => "/cricket/umpires/add"}
      getEditPath={(id) => `/cricket/umpires/${id}/edit`}
      columns={[
        { key: "name", label: "Name" },
        { key: "last_name", label: "Last Name" },
      ]}
    />
  );
}
