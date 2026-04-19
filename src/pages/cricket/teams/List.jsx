import ListTemplate from "../_templates/ListTemplate";
import { listTeams, deleteTeam } from "../../../api/coredata.api";

export default function TeamList() {
  return (
    <ListTemplate
      title="Teams"
      fetchFn={listTeams}
      deleteFn={deleteTeam}
      getAddPath={() => "/cricket/teams/add"}
      getEditPath={(id) => `/cricket/teams/${id}/edit`}
      columns={[
        { key: "name", label: "Name" },
        { key: "short_name", label: "Short" },
        { key: "team_type", label: "Type" },
      ]}
    />
  );
}
