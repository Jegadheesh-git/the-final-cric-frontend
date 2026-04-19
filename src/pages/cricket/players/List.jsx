import ListTemplate from "../_templates/ListTemplate";
import { listPlayers, deletePlayer } from "../../../api/coredata.api";

export default function PlayerList() {
  return (
    <ListTemplate
      title="Players"
      fetchFn={listPlayers}
      deleteFn={deletePlayer}
      getAddPath={() => "/cricket/players/add"}
      getEditPath={(id) => `/cricket/players/${id}/edit`}
      columns={[
        { key: "first_name", label: "First Name" },
        { key: "last_name", label: "Last Name" },
        { key: "role", label: "Role" },
      ]}
    />
  );
}
