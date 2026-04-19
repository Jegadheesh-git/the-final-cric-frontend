import ListTemplate from "../_templates/ListTemplate";
import {
  listTournaments,
  deleteTournament,
} from "../../../api/tournament.api"

export default function TournamentList() {
  return (
    <ListTemplate
      title="Tournaments"
      fetchFn={listTournaments}
      deleteFn={deleteTournament}
      getAddPath={() => "/cricket/tournaments/add"}
      getEditPath={(id) => `/cricket/tournaments/${id}/edit`}
      columns={[
        { key: "name", label: "Name" },
        { key: "short_name", label: "Display Name" },
      ]}
    />
  );
}
